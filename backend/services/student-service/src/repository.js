import { ObjectId } from "mongodb";

import {
  applications,
  companies,
  files,
  internships,
  resumes,
  savedInternships,
  students,
  tickets,
} from "./db.js";

import { fail } from "./security.js";

const applicationToApi = {
  APPLIED: "Submitted",
  SHORTLISTED: "Shortlisted",
  INTERVIEW: "Interview",
  SELECTED: "Selected",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

function objectId(value) {
  return ObjectId.createFromHexString(value);
}

function durationWeeks(duration) {
  const match =
    /^(\d+)\s+(week|weeks|month|months|year|years)$/i.exec(
      duration ?? "",
    );

  if (!match) return duration || "Not specified";

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  if (unit.startsWith("month")) return amount * 4;
  if (unit.startsWith("year")) return amount * 52;
  return amount;
}

function workType(value) {
  return /^onsite$/i.test(value ?? "") ? "On-site" : value;
}

function profileDto(student, resume, saved) {
  const education =
    resume.education_records ??
    (resume.education
      ? [
          {
            title: resume.education,
            detail: resume.institute ?? "",
          },
        ]
      : []);

  return {
    firstName: student.first_name ?? "",
    lastName: student.last_name ?? "",
    email: student.email,
    phone: resume.phone_number ?? "",
    location: resume.location ?? "",
    summary: resume.summary ?? "",
    skills: resume.skills ?? [],
    education,
    experience: resume.experience ?? [],
    saved: saved.map(({ job_id }) => job_id.toString()),
    revision: resume.revision ?? 0,
    createdAt: student.created_at,
    readAt: resume.read_at ?? new Date(0),
  };
}

function roleDto(internship, company) {
  return {
    _id: internship._id.toString(),
    title: internship.title,
    company: company?.company_name ?? "Organisation",
    companyId: internship.company_id?.toString(),
    location:
      internship.location ?? company?.location ?? "Not specified",
    workType: workType(internship.internship_mode),
    skills: internship.required_skills ?? [],
    weeks: durationWeeks(internship.duration),
    duration: internship.duration,
    logoColor: internship.logo_color ?? "#2448d8",
    description: internship.description ?? "",
    deadline: internship.deadline ?? null,
    stipend: internship.stipend ?? null,
    minCgpa: internship.min_cgpa ?? 0,
    targetSemester: internship.target_semester ?? 1,
  };
}

function applicationDto(record, role, company) {
  return {
    _id: record._id.toString(),
    roleId: record.job_id.toString(),
    title: role?.title ?? "Internship",
    company: company?.company_name ?? "Organisation",
    weeks: durationWeeks(role?.duration),
    status: applicationToApi[record.status] ?? record.status,
    note: record.note ?? "",
    mentor: record.mentor ?? null,
    feedback: record.feedback ?? null,
    grade: record.grade ?? null,
    tasks: record.tasks ?? [],
    createdAt: record.created_at,
    updatedAt: record.updated_at ?? record.created_at,
  };
}

class StudentRepository {
  async ensure(account) {
    const studentId = objectId(account.id);
    const student = await students.findOne({ _id: studentId });

    if (!student) {
      fail(404, "Student account not found.");
    }

    const resume = await resumes.findOneAndUpdate(
      { student_id: studentId },
      {
        $setOnInsert: {
          student_id: studentId,
          institute: "",
          education: "",
          cgpa: 0,
          semester: 1,
          experience_months: 0,
          phone_number: "",
          skills: [],
          projects: [],
          education_records: [],
          experience: [],
          location: "",
          summary: "",
          revision: 0,
          read_at: new Date(0),
          updated_at: new Date(),
        },
      },
      { upsert: true, returnDocument: "after" },
    );

    const saved = await savedInternships
      .find({ student_id: studentId })
      .toArray();

    return profileDto(student, resume, saved);
  }

  async overview(account) {
    const studentId = objectId(account.id);
    const profile = await this.ensure(account);

    const [openRoles, records, documents, messages] =
      await Promise.all([
        internships
          .find({ status: "OPEN" })
          .sort({ updated_at: -1 })
          .toArray(),
        applications
          .find({
            student_id: studentId,
            status: { $ne: "MATCHED" },
          })
          .sort({ updated_at: -1, created_at: -1 })
          .toArray(),
        files
          .find(
            { student_id: studentId },
            { projection: { data: 0, student_id: 0 } },
          )
          .sort({ updated_at: -1 })
          .toArray(),
        tickets
          .find({
            account_id: studentId,
            account_type: "STUDENT",
          })
          .sort({ updated_at: -1 })
          .toArray(),
      ]);

    const jobIds = new Map();
    for (const role of openRoles) jobIds.set(role._id.toString(), role);

    const missingIds = records
      .map(({ job_id }) => job_id)
      .filter((id) => !jobIds.has(id.toString()));

    if (missingIds.length) {
      for (const role of await internships
        .find({ _id: { $in: missingIds } })
        .toArray()) {
        jobIds.set(role._id.toString(), role);
      }
    }

    const companyIds = [
      ...new Set(
        [...jobIds.values()]
          .map(({ company_id }) => company_id?.toString())
          .filter(Boolean),
      ),
    ].map(objectId);

    const companyMap = new Map(
      (
        await companies
          .find({ _id: { $in: companyIds } })
          .toArray()
      ).map((company) => [company._id.toString(), company]),
    );

    const roles = openRoles.map((role) =>
      roleDto(
        role,
        companyMap.get(role.company_id?.toString()),
      ),
    );

    return {
      profile,
      roles,
      applications: records.map((record) => {
        const role = jobIds.get(record.job_id.toString());
        return applicationDto(
          record,
          role,
          companyMap.get(role?.company_id?.toString()),
        );
      }),
      documents: documents.map((document) => ({
        _id: document._id.toString(),
        slot: document.slot,
        title: document.original_filename,
        mime: document.mime_type,
        size: document.size,
        updatedAt: document.updated_at,
      })),
      tickets: messages.map((ticket) => ({
        _id: ticket._id.toString(),
        status:
          ticket.status === "CLOSED" ? "Closed" : ticket.status,
        message: ticket.message,
        reply: ticket.reply ?? null,
        createdAt: ticket.created_at,
        updatedAt: ticket.updated_at,
      })),
    };
  }

  async saveProfile(owner, { revision, ...changes }) {
    const studentId = objectId(owner);
    const resumeChanges = {
      phone_number: changes.phone,
      location: changes.location,
      summary: changes.summary,
      skills: changes.skills,
      education_records: changes.education,
      experience: changes.experience,
      updated_at: new Date(),
    };

    const revisionFilter =
      revision === 0
        ? {
            $or: [
              { revision: 0 },
              { revision: { $exists: false } },
            ],
          }
        : { revision };

    const result = await resumes.updateOne(
      { student_id: studentId, ...revisionFilter },
      { $set: resumeChanges, $inc: { revision: 1 } },
    );

    if (!result.matchedCount) {
      fail(409, "Your profile changed. Refresh before editing.");
    }

    await students.updateOne(
      { _id: studentId },
      {
        $set: {
          first_name: changes.firstName,
          last_name: changes.lastName,
        },
      },
    );
  }

  async openRole(id) {
    const role = await internships.findOne({
      _id: objectId(id),
      status: "OPEN",
      $or: [
        { deadline: { $exists: false } },
        { deadline: null },
        { deadline: { $gt: new Date() } },
      ],
    });

    if (!role) fail(404, "This internship is no longer open.");
    return role;
  }

  async bookmark(owner, id, save) {
    const target = {
      student_id: objectId(owner),
      job_id: objectId(id),
    };

    if (save) {
      await this.openRole(id);
      await savedInternships.updateOne(
        target,
        { $setOnInsert: { ...target, created_at: new Date() } },
        { upsert: true },
      );
    } else {
      await savedInternships.deleteOne(target);
    }
  }

  async apply(account, roleId, { note, shareCV }) {
    const studentId = objectId(account.id);
    const jobId = objectId(roleId);
    await this.openRole(roleId);

    const profile = await this.ensure(account);
    if (!profile.firstName || !profile.lastName) {
      fail(400, "Complete your first and last name in My Profile.");
    }

    const resume = await resumes.findOne({ student_id: studentId });
    const cv = shareCV
      ? await files.findOne({ student_id: studentId, slot: "cv" })
      : null;

    if (shareCV && !cv) fail(400, "Please upload your CV first.");

    const existing = await applications.findOne({
      student_id: studentId,
      job_id: jobId,
    });

    if (existing && existing.status !== "MATCHED") {
      fail(409, "You already applied for this internship.");
    }

    const application = {
      student_id: studentId,
      resume_id: resume._id,
      job_id: jobId,
      status: "APPLIED",
      note,
      cv_document_id: cv?._id ?? null,
      profile_snapshot: {
        first_name: profile.firstName,
        last_name: profile.lastName,
        email: profile.email,
        phone_number: profile.phone,
        location: profile.location,
        summary: profile.summary,
        skills: profile.skills,
        education: profile.education,
        experience: profile.experience,
      },
      updated_at: new Date(),
    };

    if (existing) {
      await applications.updateOne(
        { _id: existing._id, status: "MATCHED" },
        { $set: application },
      );
    } else {
      await applications.insertOne({
        ...application,
        match_score: null,
        matched_skills: [],
        interview_details: null,
        tasks: [],
        created_at: new Date(),
      });
    }
  }

  async withdraw(owner, id) {
    const result = await applications.updateOne(
      {
        _id: objectId(id),
        student_id: objectId(owner),
        status: { $in: ["APPLIED", "SHORTLISTED", "INTERVIEW"] },
      },
      {
        $set: {
          status: "WITHDRAWN",
          withdrawn_at: new Date(),
          updated_at: new Date(),
        },
        $unset: { profile_snapshot: "", cv_document_id: "" },
      },
    );

    if (!result.matchedCount) {
      fail(409, "This application cannot be withdrawn.");
    }
  }

  async submit(owner, id, task, note) {
    const result = await applications.updateOne(
      {
        _id: objectId(id),
        student_id: objectId(owner),
        status: "SELECTED",
        tasks: { $elemMatch: { id: task, submittedOn: null } },
      },
      {
        $set: {
          "tasks.$.note": note,
          "tasks.$.submittedOn": new Date(),
          "tasks.$.progress": 100,
          updated_at: new Date(),
        },
      },
    );

    if (!result.matchedCount) {
      fail(409, "Task unavailable or already submitted.");
    }
  }

  async ticket(owner, message) {
    const now = new Date();
    await tickets.insertOne({
      account_id: objectId(owner),
      account_type: "STUDENT",
      status: "OPEN",
      message,
      reply: null,
      created_at: now,
      updated_at: now,
    });
  }

  async close(owner, id) {
    const result = await tickets.updateOne(
      {
        _id: objectId(id),
        account_id: objectId(owner),
        account_type: "STUDENT",
        status: { $ne: "CLOSED" },
      },
      { $set: { status: "CLOSED", updated_at: new Date() } },
    );

    if (!result.matchedCount) fail(404, "Open ticket not found.");
  }

  async read(owner) {
    await resumes.updateOne(
      { student_id: objectId(owner) },
      { $set: { read_at: new Date() } },
    );
  }
}

export {
  applicationDto,
  durationWeeks,
  profileDto,
  roleDto,
};

export default new StudentRepository();
