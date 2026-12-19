import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";

import {
  applications,
  companies,
  internships,
  resumes,
  students,
} from "./db.js";

import { fail } from "./security.js";
import {
  apiToApplication,
  applicationToPerson,
  companyToApi,
  jobToApi,
} from "./mappers.js";

const objectId = (value) => ObjectId.createFromHexString(value);

function canonicalMode(value) {
  return value === "On-site" ? "Onsite" : value;
}

function durationWeeks(value) {
  const match = /^\s*(\d+)\s*(week|weeks|month|months|year|years)\s*$/i.exec(value ?? "");
  if (!match) return Number(value) || 0;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  if (unit.startsWith("month")) return amount * 4;
  if (unit.startsWith("year")) return amount * 52;
  return amount;
}

function jobDocument(item, companyId) {
  const published = item.status === "Published";

  return {
    company_id: companyId,
    title: item.title,
    department: item.department,
    description: item.description,
    duration: item.duration,
    internship_mode: canonicalMode(item.mode),
    required_skills: item.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
    location: item.location,
    deadline: item.deadline
      ? new Date(`${item.deadline}T23:59:59.999Z`)
      : null,
    status: published ? "OPEN" : "CLOSED",
    publication_status: item.status.toUpperCase(),
    min_cgpa: 0,
    target_semester: 1,
    min_experience_months: 0,
    stipend: 0,
    dsl_policy: "",
    updated_at: new Date(),
  };
}

class OrganisationRepository {
  async publicInternships() {
    const approvedCompanies = await companies
      .find(
        { verified: true, status: { $ne: "SUSPENDED" } },
        { projection: { company_name: 1, location: 1 } },
      )
      .toArray();

    if (!approvedCompanies.length) return [];

    const companyMap = new Map(
      approvedCompanies.map((company) => [company._id.toString(), company]),
    );
    const jobs = await internships
      .find({
        company_id: { $in: approvedCompanies.map(({ _id }) => _id) },
        status: "OPEN",
        publication_status: { $ne: "DRAFT" },
      })
      .sort({ updated_at: -1 })
      .toArray();

    return jobs.map((job) => {
      const company = companyMap.get(job.company_id?.toString());
      const weeks = durationWeeks(job.duration);

      return {
        id: job._id.toString(),
        title: job.title,
        company: company?.company_name ?? "Organisation",
        location: job.location ?? company?.location ?? "Not specified",
        workType: /^onsite$/i.test(job.internship_mode ?? "") ? "On-site" : job.internship_mode ?? "Not specified",
        skills: job.required_skills ?? [],
        weeks,
        closingDate: job.deadline ? new Date(job.deadline).toISOString() : null,
        logoColor: job.logo_color ?? "#2448d8",
        description: job.description ?? "",
      };
    });
  }

  async company(id) {
    const company = await companies.findOne({ _id: objectId(id) });
    if (!company) fail(404, "Organisation account not found.");
    if (!company.verified) fail(403, "Organisation approval is required.");
    return company;
  }

  async overview(id) {
    const company = await this.company(id);
    const companyId = company._id;
    const jobs = await internships
      .find({ company_id: companyId })
      .sort({ updated_at: -1 })
      .toArray();
    const jobMap = new Map(
      jobs.map((job) => [job._id.toString(), job]),
    );

    const records = jobs.length
      ? await applications
          .find({ job_id: { $in: jobs.map(({ _id }) => _id) } })
          .sort({ created_at: -1 })
          .toArray()
      : [];

    const studentIds = [
      ...new Set(records.map(({ student_id }) => student_id.toString())),
    ].map(objectId);

    const [studentRows, resumeRows] = await Promise.all([
      students.find({ _id: { $in: studentIds } }).toArray(),
      resumes.find({ student_id: { $in: studentIds } }).toArray(),
    ]);

    const studentMap = new Map(
      studentRows.map((student) => [student._id.toString(), student]),
    );
    const resumeMap = new Map(
      resumeRows.map((resume) => [resume.student_id.toString(), resume]),
    );

    const people = records.map((record) =>
      applicationToPerson(
        record,
        studentMap.get(record.student_id.toString()),
        resumeMap.get(record.student_id.toString()),
      ),
    );

    const selected = records.filter(
      ({ status }) => status === "SELECTED",
    );
    const interns = selected.map((record) => {
      const student = studentMap.get(record.student_id.toString());
      return {
        id: record._id.toString(),
        name:
          [student?.first_name, student?.last_name]
            .filter(Boolean)
            .join(" ") || "Student",
        role: jobMap.get(record.job_id.toString())?.title ?? "Intern",
        mentor: record.mentor ?? "Pending",
        progress: Number(record.progress ?? 0),
        feedback: record.feedback ?? "",
      };
    });

    const tasks = selected.flatMap((record) =>
      (record.tasks ?? []).map((task) => ({
        ...task,
        id: String(task.id),
        owner: record._id.toString(),
        status:
          task.status ??
          (task.submittedOn ? "Submitted" : "Open"),
      })),
    );

    const activity = people.slice(0, 10).map((person) => [
      `${person.name} · ${person.status}`,
      jobMap.get(objectId(person.job).toString())?.title ?? "Internship",
    ]);

    return {
      company: companyToApi(company),
      jobs: jobs.map(jobToApi),
      people,
      interns,
      tasks,
      team: company.team ?? [],
      activity: activity.length
        ? activity
        : [["Organisation portal ready", "No recent activity"]],
    };
  }

  async updateState(id, patch) {
    const company = await this.company(id);
    const companyId = company._id;

    if (patch.jobs) await this.updateJobs(companyId, patch.jobs);
    if (patch.people) await this.updatePeople(companyId, patch.people);
    if (patch.interns) await this.updateInterns(companyId, patch.interns);
    if (patch.tasks) await this.updateTasks(companyId, patch.tasks);
    if (patch.team) {
      await companies.updateOne(
        { _id: companyId },
        { $set: { team: patch.team } },
      );
    }
    if (patch.company) {
      await companies.updateOne(
        { _id: companyId },
        {
          $set: {
            company_name: patch.company.name,
            industry: patch.company.industry,
            company_size: patch.company.size,
            location: patch.company.city,
            website: patch.company.website,
            contact_email: patch.company.email,
            about: patch.company.about,
          },
        },
      );
    }

    return this.overview(id);
  }

  async updateJobs(companyId, rows) {
    for (const item of rows) {
      const document = jobDocument(item, companyId);

      if (typeof item.id === "string" && ObjectId.isValid(item.id)) {
        await internships.updateOne(
          { _id: objectId(item.id), company_id: companyId },
          { $set: document },
        );
      } else {
        await internships.insertOne({
          ...document,
          created_at: new Date(),
        });
      }
    }
  }

  async ownedApplication(companyId, applicationId) {
    const record = await applications.findOne({ _id: applicationId });
    if (!record) return null;

    const owned = await internships.findOne({
      _id: record.job_id,
      company_id: companyId,
    });

    return owned ? record : null;
  }

  async updatePeople(companyId, rows) {
    for (const person of rows) {
      const applicationId = objectId(person.id);
      const current = await this.ownedApplication(companyId, applicationId);
      if (!current) continue;

      const status = apiToApplication[person.status];
      const changes = {
        status,
        review_status: person.status,
        review_notes: person.notes ?? "",
        updated_at: new Date(),
      };

      if (person.interview) {
        changes.interview_details = {
          scheduled_at: person.interview,
        };
      }

      if (status === "SELECTED" && current.status !== "SELECTED") {
        changes.tasks = current.tasks ?? [];
        changes.progress = current.progress ?? 0;
      }

      await applications.updateOne(
        { _id: applicationId },
        { $set: changes },
      );
    }
  }

  async updateInterns(companyId, rows) {
    for (const intern of rows) {
      const applicationId = objectId(intern.id);
      if (!(await this.ownedApplication(companyId, applicationId))) continue;

      await applications.updateOne(
        { _id: applicationId, status: "SELECTED" },
        {
          $set: {
            mentor: intern.mentor,
            progress: intern.progress,
            feedback: intern.feedback ?? "",
            updated_at: new Date(),
          },
        },
      );
    }
  }

  async updateTasks(companyId, rows) {
    const grouped = Map.groupBy(rows, ({ owner }) => owner);

    for (const [owner, tasks] of grouped) {
      const applicationId = objectId(owner);
      if (!(await this.ownedApplication(companyId, applicationId))) continue;

      await applications.updateOne(
        { _id: applicationId, status: "SELECTED" },
        {
          $set: {
            tasks: tasks.map(({ owner: _owner, ...task }) => ({
              ...task,
              id:
                typeof task.id === "string" && task.id.length
                  ? task.id
                  : randomUUID(),
            })),
            updated_at: new Date(),
          },
        },
      );
    }
  }
}

export { jobDocument };
export default new OrganisationRepository();
