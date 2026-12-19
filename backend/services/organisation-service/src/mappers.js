const applicationToApi = {
  MATCHED: "In review",
  APPLIED: "Submitted",
  SHORTLISTED: "Shortlisted",
  INTERVIEW: "Interview",
  SELECTED: "Selected",
  REJECTED: "Rejected",
  WITHDRAWN: "Rejected",
};

export const apiToApplication = {
  Submitted: "APPLIED",
  "In review": "APPLIED",
  Shortlisted: "SHORTLISTED",
  Interview: "INTERVIEW",
  Selected: "SELECTED",
  Rejected: "REJECTED",
};

export function jobToApi(job) {
  const publication =
    job.publication_status ??
    (job.status === "OPEN" ? "PUBLISHED" : "CLOSED");

  return {
    id: job._id.toString(),
    title: job.title,
    department: job.department ?? "General",
    deadline: job.deadline
      ? new Date(job.deadline).toISOString().slice(0, 10)
      : "",
    skills: (job.required_skills ?? []).join(", "),
    status:
      publication === "DRAFT"
        ? "Draft"
        : publication === "PUBLISHED"
          ? "Published"
          : "Closed",
    duration: job.duration ?? "",
    mode:
      /^onsite$/i.test(job.internship_mode ?? "")
        ? "On-site"
        : job.internship_mode,
    location: job.location ?? "",
    description: job.description ?? "",
  };
}

export function applicationToPerson(
  application,
  student,
  resume,
) {
  const name = [student?.first_name, student?.last_name]
    .filter(Boolean)
    .join(" ") || "Student";

  return {
    id: application._id.toString(),
    name,
    job: application.job_id.toString(),
    status:
      application.review_status ??
      applicationToApi[application.status] ??
      application.status,
    match: Math.round(application.match_score ?? 0),
    study: [
      resume?.education,
      resume?.semester
        ? `Semester ${resume.semester}`
        : null,
    ]
      .filter(Boolean)
      .join(" · ") || "Profile pending",
    interview:
      application.interview_details?.scheduled_at ?? "",
    notes: application.review_notes ?? "",
  };
}

export function companyToApi(company) {
  return {
    name: company.company_name,
    industry: company.industry ?? "",
    size: company.company_size ?? "",
    city: company.location ?? "",
    website: company.website ?? "",
    email: company.contact_email,
    about: company.about ?? "",
  };
}
