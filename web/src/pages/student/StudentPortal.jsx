import { useState } from "react";

import {
  Link,
  useOutletContext,
  useSearchParams,
} from "react-router";

import {
  Bookmark,
  Check,
  Clock,
  FileText,
  Upload,
  Search,
  BriefcaseBusiness,
} from "lucide-react";

import { shortDate } from "../../student/client";

const card =
  "min-w-0 rounded-xl border border-[#e7e9ef] bg-white p-5 shadow-[0_2px_6px_rgba(23,32,51,0.02)]";

const primary =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2448d8] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1936ad] disabled:cursor-not-allowed disabled:opacity-50";

const secondary =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#dfe2e8] bg-white px-4 py-2 text-xs font-bold text-[#485165] hover:bg-[#f7f8fb]";

const input =
  "w-full min-w-0 rounded-lg border border-[#dfe2e8] bg-white px-3 py-2.5 text-sm text-[#172033] outline-none focus:border-[#2448d8]";

const title =
  "font-heading text-[27px] font-extrabold tracking-[-0.8px] text-[#172033]";

function PageHeader({ heading, description }) {
  return (
    <div className="mb-6">
      <h1 className={title}>{heading}</h1>

      <p className="mt-1.5 text-xs text-[#778090]">
        {description}
      </p>
    </div>
  );
}

function EmptyState({ children }) {
  return (
    <div className={`${card} py-12 text-center`}>
      <BriefcaseBusiness
        size={32}
        className="mx-auto mb-3 text-[#2448d8]"
      />

      <p className="text-sm text-[#778090]">
        {children}
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    Submitted: "bg-blue-50 text-blue-700",

    Shortlisted: "bg-purple-50 text-purple-700",

    Interview: "bg-amber-50 text-amber-700",

    Selected: "bg-emerald-50 text-emerald-700",

    Rejected: "bg-red-50 text-red-700",

    Withdrawn: "bg-slate-100 text-slate-600",

    Open: "bg-blue-50 text-blue-700",

    Answered: "bg-emerald-50 text-emerald-700",

    Closed: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1
      text-[10px] font-bold
      ${colors[status] || "bg-slate-100"}`}
    >
      {status}
    </span>
  );
}

// ========================================
// 1. STUDENT DASHBOARD
// ========================================

export function StudentDashboard() {
  const {
    profile,
    applications,
    active,
    saved,
    strength,
    roles,
    change,
    busy,
  } = useOutletContext();

  const firstName =
    profile.firstName ||
    profile.email.split("@")[0];

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 18
        ? "Good afternoon"
        : "Good evening";

  const recommended = [...roles]
    .sort((a, b) => b.match - a.match)
    .slice(0, 3);

  const cv = profile.documents.find(
    (file) => file.slot === "cv",
  );

  const stats = [
    {
      label: "Applications",

      value: applications.length,

      hint: `${active} active`,

      icon: FileText,

      color: "bg-blue-50 text-blue-700",

      path: "/student/applications",
    },

    {
      label: "Interviews",

      value: applications.filter(
        (item) => item.status === "Interview",
      ).length,

      hint: "At interview stage",

      icon: Clock,

      color: "bg-amber-50 text-amber-700",

      path: "/student/applications",
    },

    {
      label: "Profile strength",

      value: `${strength}%`,

      hint: "Edit your profile",

      icon: Check,

      color: "bg-emerald-50 text-emerald-700",

      path: "/student/profile",
    },

    {
      label: "Saved roles",

      value: saved.length,

      hint: "View saved roles",

      icon: Bookmark,

      color: "bg-purple-50 text-purple-700",

      path: "/student/internships?saved=1",
    },
  ];

  return (
    <>
      <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[1px] text-[#2448d8]">
        {new Date().toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
      </p>

      <PageHeader
        heading={`${greeting}, ${firstName}`}
        description="Here’s what’s happening with your internship journey."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(
          ({
            label,
            value,
            hint,
            icon: Icon,
            color,
            path,
          }) => (
            <Link
              key={label}
              to={path}
              className={`${card} flex items-center gap-4
              transition-all hover:border-blue-200
              hover:shadow-md`}
            >
              <span
                className={`grid size-11 shrink-0
                place-items-center rounded-xl ${color}`}
              >
                <Icon size={20} />
              </span>

              <div>
                <p className="text-[11px] text-[#778090]">
                  {label}
                </p>

                <strong className="block text-2xl font-extrabold">
                  {value}
                </strong>

                <p className="text-[10px] text-[#8e96a5]">
                  {hint}
                </p>
              </div>
            </Link>
          ),
        )}
      </div>

      <section
        className={`${card} mt-6 flex flex-col
        gap-5 bg-linear-to-r from-white to-[#eef2ff]
        md:flex-row md:items-center md:p-9`}
      >
        <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[#e9edff] text-[#2448d8]">
          <FileText size={28} />
        </div>

        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[1.2px] text-[#2448d8]">
            Internship matching
          </p>

          <h2 className="mt-2 text-xl font-extrabold">
            {cv
              ? "Your CV is ready for applications"
              : "Add your CV to your profile"}
          </h2>

          <p className="mt-2 text-xs text-[#778090]">
            Add your skills to receive more relevant
            internship recommendations.
          </p>

          {cv && (
            <p className="mt-2 break-all text-xs text-[#2448d8]">
              {cv.title}
            </p>
          )}
        </div>

        <label className={`${primary} shrink-0 md:ml-auto`}>
          <Upload size={16} />

          {cv ? "Replace CV" : "Upload CV"}

          <input
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files[0];

              if (file) {
                change("/files/cv", "PUT", file);
              }

              event.target.value = "";
            }}
          />
        </label>
      </section>

      <div className="mt-7 mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">
          Recommended internships
        </h2>

        <Link
          to="/student/internships"
          className="text-xs font-bold text-[#2448d8]"
        >
          Explore all →
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {recommended.map((role) => (
          <Link
            key={role._id}
            to={`/student/internships?q=${encodeURIComponent(role.title)}`}
            className={`${card} transition-all
            hover:border-[#aabaff]
            hover:shadow-md`}
          >
            <h3 className="text-sm font-bold">
              {role.title}
            </h3>

            <p className="mt-2 text-xs text-[#778090]">
              {role.company} · {role.location}
            </p>

            <p className="mt-3 text-xs font-bold text-[#158063]">
              {role.match}%{" "}
              {role.source === "agent"
                ? "AI match"
                : "skills match"}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}

// ========================================
// 2. EXPLORE INTERNSHIPS
// ========================================

export function ExploreInternships() {
  const {
    profile,
    roles,
    applications,
    change,
    busy,
  } = useOutletContext();

  const [params, setParams] = useSearchParams();

  const [location, setLocation] = useState("");

  const [workType, setWorkType] = useState("");

  const [duration, setDuration] = useState("");

  const [skill, setSkill] = useState("");

  const [selected, setSelected] = useState(null);

  const [success, setSuccess] = useState("");

  const query = params.get("q") || "";

  const savedOnly = params.get("saved") === "1";

  const cv = profile.documents.find(
    (file) => file.slot === "cv",
  );

  function updateParam(key, value) {
    const next = new URLSearchParams(params);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    setParams(next, {
      replace: true,
    });
  }

  const filtered = [...roles]
    .filter((role) => {
      const searchable = [
        role.title,
        role.company,
        ...role.skills,
      ]
        .join(" ")
        .toLowerCase();

      return (
        searchable.includes(
          query.trim().toLowerCase(),
        ) &&
        (!location || role.location === location) &&
        (!workType || role.workType === workType) &&
        (!duration ||
          String(role.weeks) === duration) &&
        (!skill || role.skills.includes(skill)) &&
        (!savedOnly ||
          profile.saved.includes(role._id))
      );
    })
    .sort((a, b) => b.match - a.match);

  const filters = [
    {
      label: "All locations",

      options: [
        ...new Set(roles.map((role) => role.location)),
      ],

      value: location,
      setter: setLocation,
    },

    {
      label: "All work types",

      options: [
        ...new Set(roles.map((role) => role.workType)),
      ],

      value: workType,
      setter: setWorkType,
    },

    {
      label: "Duration in weeks",

      options: [
        ...new Set(roles.map((role) => role.weeks)),
      ],

      value: duration,
      setter: setDuration,
    },

    {
      label: "All skills",

      options: [
        ...new Set(
          roles.flatMap((role) => role.skills),
        ),
      ],

      value: skill,
      setter: setSkill,
    },
  ];

  async function apply(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    const result = await change(
      `/applications/${selected._id}`,

      "POST",

      {
        note: form.get("note"),

        shareCV: form.has("shareCV"),
      },
    );

    if (result) {
      setSelected(null);

      setSuccess(
        "Your application has been submitted.",
      );
    }
  }

  return (
    <>
      <PageHeader
        heading="Explore internships"
        description="Discover opportunities that match your skills and interests."
      />

      <div className={`${card} mb-5`}>
        <label className="mb-3 flex items-center gap-3 rounded-lg border border-[#dfe2e8] px-3">
          <Search size={18} className="text-[#8a91a0]" />

          <input
            type="search"
            value={query}
            onChange={(event) =>
              updateParam("q", event.target.value)
            }
            placeholder="Search by role, company or skill"
            className="h-11 min-w-0 flex-1 text-sm outline-none"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filters.map((filter) => (
            <select
              key={filter.label}
              className={input}
              aria-label={filter.label}
              value={filter.value}
              onChange={(event) =>
                filter.setter(event.target.value)
              }
            >
              <option value="">{filter.label}</option>

              {filter.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ))}
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#778090]">
          {filtered.length} opportunities shown
        </p>

        <button
          className={savedOnly ? primary : secondary}
          onClick={() =>
            updateParam(
              "saved",
              savedOnly ? "" : "1",
            )
          }
        >
          <Bookmark size={16} />

          Saved roles ({profile.saved.length})
        </button>
      </div>

      {success && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          {success}
        </p>
      )}

      {selected && (
        <section className={`${card} mb-6`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                {selected.title}
              </h2>

              <p className="mt-1 text-sm text-[#778090]">
                {selected.company}
              </p>
            </div>

            <button
              className={secondary}
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>

          <p className="my-5 text-sm leading-6 text-[#596274]">
            {selected.description}
          </p>

          <p className="mb-4 text-xs text-[#778090]">
            Application deadline ·{" "}
            {selected.deadline
              ? shortDate(selected.deadline)
              : "Not specified"}
          </p>

          {applications.some(
            (item) => item.roleId === selected._id,
          ) ? (
            <p className="font-bold text-[#158063]">
              You have already applied.
            </p>
          ) : (
            <form onSubmit={apply}>
              <textarea
                className={input}
                rows={4}
                name="note"
                maxLength={1500}
                placeholder="Write a short cover note..."
              />

              {cv && (
                <label className="my-4 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="shareCV"
                  />

                  Attach {cv.title}
                </label>
              )}

              <p className="my-3 text-xs text-[#778090]">
                Your application includes a copy of
                your current student profile.
              </p>

              <button
                className={primary}
                disabled={busy}
              >
                Submit application
              </button>
            </form>
          )}
        </section>
      )}

      {!filtered.length && (
        <EmptyState>
          No internships match your filters.
        </EmptyState>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((role) => {
          const isSaved = profile.saved.includes(
            role._id,
          );

          const applied = applications.some(
            (item) => item.roleId === role._id,
          );

          return (
            <article
              key={role._id}
              className={`${card} flex flex-col
              transition-all duration-200
              hover:border-[#aabaff]
              hover:shadow-[0_5px_18px_rgba(36,72,216,0.09)]`}
            >
              <div className="flex items-center justify-between">
                <span
                  style={{
                    backgroundColor: role.logoColor,
                  }}
                  className="grid size-10 place-items-center rounded-xl font-bold text-white"
                >
                  {role.company[0]}
                </span>

                <span className="rounded-full bg-[#eaf8f2] px-3 py-1 text-[10px] font-bold text-[#158063]">
                  {role.match}% match
                </span>

                <button
                  disabled={busy}
                  aria-label={
                    isSaved
                      ? "Remove saved internship"
                      : "Save internship"
                  }
                  onClick={() =>
                    change(
                      `/saved/${role._id}`,

                      isSaved ? "DELETE" : "PUT",
                    )
                  }
                >
                  <Bookmark
                    size={19}
                    fill={
                      isSaved ? "#2448d8" : "none"
                    }
                    className="text-[#2448d8]"
                  />
                </button>
              </div>

              <h3 className="mt-5 text-base font-bold">
                {role.title}
              </h3>

              <p className="mt-1 text-xs text-[#778090]">
                {role.company}
              </p>

              <p className="mt-2 text-xs text-[#778090]">
                {role.location} · {role.workType} ·{" "}
                {role.weeks} weeks
              </p>

              <div className="my-4 flex flex-wrap gap-2">
                {role.skills.map((item) => (
                  <span
                    key={item}
                    className="rounded-md bg-[#f2f4f7] px-2.5 py-1 text-[10px] text-[#626b7b]"
                  >
                    {item}
                  </span>
                ))}
              </div>

              {role.sample && (
                <small className="mb-3 text-[10px] text-[#8a91a0]">
                  Sample internship
                </small>
              )}

              <button
                className={`${secondary} mt-auto`}
                onClick={() => {
                  setSelected(role);
                  setSuccess("");

                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  });
                }}
              >
                {applied
                  ? "View application details"
                  : "View internship"}
              </button>
            </article>
          );
        })}
      </div>
    </>
  );
}

// ========================================
// 3. MY APPLICATIONS
// ========================================

export function MyApplications() {
  const {
    applications,
    change,
    busy,
    reload,
  } = useOutletContext();

  const [status, setStatus] = useState("");

  const stages = [
    "Submitted",
    "Shortlisted",
    "Interview",
    "Selected",
    "Rejected",
    "Withdrawn",
  ];

  const filtered = applications.filter(
    (item) => !status || item.status === status,
  );

  function exportCSV() {
    const rows = [
      ["Internship", "Company", "Status", "Date"],

      ...filtered.map((item) => [
        item.title,
        item.company,
        item.status,
        shortDate(item.createdAt),
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value)
                .replace(/^(?=\s*[=+@-])/, "'")
                .replaceAll('"', '""')}"`,
          )
          .join(","),
      )
      .join("\r\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");

    anchor.href = url;

    anchor.download = "internhub-applications.csv";

    anchor.click();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 10000);
  }

  return (
    <>
      <PageHeader
        heading="My applications"
        description="Track the progress of your internship applications."
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <select
          className={`${input} max-w-55`}
          aria-label="Application status"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value)
          }
        >
          <option value="">All applications</option>

          {stages.map((stage) => (
            <option key={stage}>{stage}</option>
          ))}
        </select>

        <button className={secondary} onClick={reload}>
          Refresh status
        </button>

        <button
          className={`${primary} sm:ml-auto`}
          onClick={exportCSV}
        >
          Download summary
        </button>
      </div>

      {!filtered.length && (
        <EmptyState>
          You have no applications in this category.
        </EmptyState>
      )}

      <div className="grid gap-4">
        {filtered.map((item) => (
          <article key={item._id} className={card}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-bold">
                  {item.title}
                </h2>

                <p className="mt-1 text-xs text-[#778090]">
                  {item.company}
                </p>
              </div>

              <StatusBadge status={item.status} />
            </div>

            <p className="mt-4 text-xs text-[#778090]">
              Applied on {shortDate(item.createdAt)}
            </p>

            {item.note && (
              <p className="mt-3 text-sm text-[#596274]">
                {item.note}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              {item.status === "Selected" && (
                <Link
                  to="/student/workspace"
                  className={primary}
                >
                  Open workspace
                </Link>
              )}

              {[
                "Submitted",
                "Shortlisted",
                "Interview",
              ].includes(item.status) && (
                <button
                  disabled={busy}
                  className="text-xs font-bold text-red-600"
                  onClick={() => {
                    const confirmed = window.confirm(
                      "Withdraw this application? You cannot reapply to this listing.",
                    );

                    if (confirmed) {
                      change(
                        `/applications/${item._id}`,
                        "DELETE",
                      );
                    }
                  }}
                >
                  Withdraw application
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

// ========================================
// 4. MY PROFILE
// ========================================

export function MyProfile() {
  const {
    profile,
    strength,
    change,
    download,
    busy,
    initials,
  } = useOutletContext();

  const [tab, setTab] = useState("Personal details");

  const tabs = [
    "Personal details",
    "Education",
    "Skills",
    "Experience",
    "CV & documents",
  ];

  function profilePayload() {
    const {
      firstName,
      lastName,
      phone,
      location,
      summary,
      education,
      experience,
      skills,
      revision,
    } = profile;

    return {
      firstName,
      lastName,
      phone,
      location,
      summary,
      education,
      experience,
      skills,
      revision,
    };
  }

  async function saveDetails(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    await change("/profile", "PUT", {
      ...profilePayload(),

      firstName: form.get("firstName"),

      lastName: form.get("lastName"),

      phone: form.get("phone"),

      location: form.get("location"),

      summary: form.get("summary"),

      revision: Number(form.get("revision")),
    });
  }

  async function addRecord(event, key) {
    event.preventDefault();

    const element = event.currentTarget;

    const form = new FormData(element);

    const record =
      key === "skills"
        ? form.get("skill").trim()
        : {
            title: form.get("title"),
            detail: form.get("detail"),
          };

    const result = await change(
      "/profile",
      "PUT",
      {
        ...profilePayload(),

        [key]: [...profile[key], record],
      },
    );

    if (result) {
      element.reset();
    }
  }

  async function removeRecord(key, index) {
    if (!window.confirm("Remove this record?")) {
      return;
    }

    await change("/profile", "PUT", {
      ...profilePayload(),

      [key]: profile[key].filter(
        (_, current) => current !== index,
      ),
    });
  }

  async function uploadFile(event, slot) {
    const file = event.target.files[0];

    if (file) {
      const uploaded = await change(
        `/files/${slot}`,
        "PUT",
        file,
      );

      if (
        uploaded &&
        slot === "cv" &&
        file.type === "application/pdf" &&
        window.confirm(
          "Allow InternHub to send this CV to the configured AI provider for profile extraction and internship matching?",
        )
      ) {
        const matched = await change(
          "/ai/match-cv",
          "POST",
          { consent: true },
        );

        if (matched) {
          window.alert(
            "AI profile extraction and matching completed.",
          );
        }
      }
    }

    event.target.value = "";
  }

  const recordKey =
    tab === "Education"
      ? "education"
      : tab === "Experience"
        ? "experience"
        : "skills";

  const availableSlot = [
    "doc1",
    "doc2",
    "doc3",
    "doc4",
    "doc5",
  ].find(
    (slot) =>
      !profile.documents.some(
        (file) => file.slot === slot,
      ),
  );

  return (
    <>
      <PageHeader
        heading="My profile"
        description="Manage your personal and professional information."
      />

      <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className={`${card} h-fit text-center`}>
          {profile.photo ? (
            <img
              src={profile.photo}
              alt="Profile"
              className="mx-auto size-24 rounded-full object-cover"
            />
          ) : (
            <div className="mx-auto grid size-24 place-items-center rounded-full bg-[#e9edff] text-2xl font-bold text-[#2448d8]">
              {initials}
            </div>
          )}

          <h2 className="mt-4 text-lg font-bold">
            {profile.firstName} {profile.lastName}
          </h2>

          <p className="mt-1 break-all text-xs text-[#778090]">
            {profile.email}
          </p>

          <label className={`${secondary} mt-5`}>
            Change photo

            <input
              type="file"
              className="hidden"
              accept="image/png,image/jpeg,image/webp"
              disabled={busy}
              onChange={(event) =>
                uploadFile(event, "photo")
              }
            />
          </label>

          {profile.photo && (
            <button
              className="mt-3 block w-full text-xs text-red-600"
              onClick={() =>
                change("/files/photo", "DELETE")
              }
            >
              Remove photo
            </button>
          )}

          <div className="mt-6 border-t border-[#e7e9ef] pt-5">
            <div className="flex justify-between text-xs font-bold">
              <span>Profile strength</span>

              <span>{strength}%</span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#edf0f5]">
              <div
                className="h-full rounded-full bg-[#2448d8]"
                style={{
                  width: `${strength}%`,
                }}
              />
            </div>
          </div>
        </aside>

        <section className={card}>
          <div className="mb-6 flex flex-wrap gap-2 border-b border-[#e7e9ef] pb-3">
            {tabs.map((item) => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={`rounded-lg px-3 py-2 text-xs font-bold
                  ${
                    tab === item
                      ? "bg-[#eef1ff] text-[#2448d8]"
                      : "text-[#778090]"
                  }`}
              >
                {item}
              </button>
            ))}
          </div>

          {tab === "Personal details" && (
            <form
              key={profile.revision}
              onSubmit={saveDetails}
              className="grid gap-4 sm:grid-cols-2"
            >
              <input
                type="hidden"
                name="revision"
                value={profile.revision}
                readOnly
              />

              {[
                ["firstName", "First name"],
                ["lastName", "Last name"],
                ["email", "Email address"],
                ["phone", "Phone number"],
                ["location", "Location"],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="grid gap-2 text-xs font-bold text-[#596274]"
                >
                  {label}

                  <input
                    className={input}
                    name={key}
                    defaultValue={profile[key]}
                    readOnly={key === "email"}
                    required={[
                      "firstName",
                      "lastName",
                    ].includes(key)}
                  />
                </label>
              ))}

              <label className="grid gap-2 text-xs font-bold text-[#596274] sm:col-span-2">
                Professional summary

                <textarea
                  name="summary"
                  rows={5}
                  maxLength={2000}
                  className={input}
                  defaultValue={profile.summary}
                />
              </label>

              <button
                disabled={busy}
                className={`${primary} w-fit`}
              >
                {busy ? "Saving..." : "Save changes"}
              </button>
            </form>
          )}

          {[
            "Education",
            "Skills",
            "Experience",
          ].includes(tab) && (
            <div>
              <h2 className="mb-4 font-bold">{tab}</h2>

              <div className="grid gap-3">
                {profile[recordKey].map(
                  (record, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#e7e9ef] p-4"
                    >
                      <div>
                        <p className="text-sm font-bold">
                          {recordKey === "skills"
                            ? record
                            : record.title}
                        </p>

                        {recordKey !== "skills" && (
                          <p className="mt-1 text-xs text-[#778090]">
                            {record.detail}
                          </p>
                        )}
                      </div>

                      <button
                        className="text-xs text-red-600"
                        disabled={busy}
                        onClick={() =>
                          removeRecord(
                            recordKey,
                            index,
                          )
                        }
                      >
                        Remove
                      </button>
                    </div>
                  ),
                )}
              </div>

              <form
                key={recordKey}
                onSubmit={(event) =>
                  addRecord(event, recordKey)
                }
                className="mt-5 grid gap-3"
              >
                {recordKey === "skills" ? (
                  <input
                    name="skill"
                    placeholder="e.g. React"
                    className={input}
                    maxLength={50}
                    required
                  />
                ) : (
                  <>
                    <input
                      name="title"
                      className={input}
                      required
                      maxLength={120}
                      placeholder={
                        recordKey === "education"
                          ? "Degree or qualification"
                          : "Job title"
                      }
                    />

                    <textarea
                      name="detail"
                      className={input}
                      required
                      maxLength={500}
                      placeholder={
                        recordKey === "education"
                          ? "University, dates and details"
                          : "Company, dates and responsibilities"
                      }
                    />
                  </>
                )}

                <button
                  className={`${primary} w-fit`}
                  disabled={busy}
                >
                  {recordKey === "skills"
                    ? "Add skill"
                    : "Add record"}
                </button>
              </form>
            </div>
          )}

          {tab === "CV & documents" && (
            <>
              <div className="mb-5 flex flex-wrap gap-3">
                <label className={primary}>
                  Upload or replace CV

                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    disabled={busy}
                    onChange={(event) =>
                      uploadFile(event, "cv")
                    }
                  />
                </label>

                {availableSlot && (
                  <label className={secondary}>
                    Add document

                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.doc,.docx"
                      disabled={busy}
                      onChange={(event) =>
                        uploadFile(
                          event,
                          availableSlot,
                        )
                      }
                    />
                  </label>
                )}
              </div>

              <p className="mb-4 text-xs text-[#778090]">
                PDF, DOC or DOCX. Maximum 5 MB per file.
              </p>

              {profile.documents.map((file) => (
                <div
                  key={file.slot}
                  className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e7e9ef] p-4"
                >
                  <div>
                    <p className="break-all text-sm font-bold">
                      {file.title}
                    </p>

                    <p className="text-xs text-[#778090]">
                      {file.slot === "cv"
                        ? "CV · "
                        : ""}
                      {file.detail}
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <button
                      className="text-xs font-bold text-[#2448d8]"
                      onClick={() => download(file)}
                    >
                      Download
                    </button>

                    <button
                      className="text-xs text-red-600"
                      disabled={busy}
                      onClick={() => {
                        if (
                          window.confirm(
                            "Remove this document?",
                          )
                        ) {
                          change(
                            `/files/${file.slot}`,
                            "DELETE",
                          );
                        }
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </section>
      </div>
    </>
  );
}

// ========================================
// 5. INTERNSHIP WORKSPACE
// ========================================

export function InternshipWorkspace() {
  const {
    applications,
    change,
    busy,
    reload,
  } = useOutletContext();

  const placements = applications.filter(
    (item) => item.status === "Selected",
  );

  const [selectedId, setSelectedId] = useState("");

  const placement =
    placements.find(
      (item) => item._id === selectedId,
    ) || placements[0];

  if (!placement) {
    return (
      <>
        <PageHeader
          heading="Internship workspace"
          description="Manage your internship tasks and progress."
        />

        <EmptyState>
          No active placement. Your workspace will
          appear when you are selected for an internship.
        </EmptyState>

        <button
          className={`${secondary} mt-4`}
          onClick={reload}
        >
          Refresh
        </button>
      </>
    );
  }

  const tasks = placement.tasks || [];

  const completed = tasks.filter(
    (task) => task.submittedOn,
  ).length;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  async function submitTask(event, taskId) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    await change(
      `/workspace/${placement._id}/tasks/${taskId}`,

      "POST",

      {
        note: form.get("note"),
      },
    );
  }

  return (
    <>
      <PageHeader
        heading="Internship workspace"
        description="Track your placement, tasks and mentor feedback."
      />

      <div className="mb-5 flex flex-wrap gap-3">
        {placements.length > 1 && (
          <select
            className={`${input} max-w-80`}
            value={placement._id}
            onChange={(event) =>
              setSelectedId(event.target.value)
            }
          >
            {placements.map((item) => (
              <option key={item._id} value={item._id}>
                {item.title} · {item.company}
              </option>
            ))}
          </select>
        )}

        <button
          className={secondary}
          onClick={reload}
        >
          Refresh
        </button>
      </div>

      <section className={card}>
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">
              {placement.title}
            </h2>

            <p className="mt-2 text-sm text-[#778090]">
              {placement.company} · {placement.weeks} weeks
            </p>

            <p className="mt-2 text-xs text-[#778090]">
              Mentor · {placement.mentor || "Pending"}
            </p>
          </div>

          <StatusBadge status="Selected" />
        </div>

        <div className="mt-6 flex justify-between text-xs font-bold">
          <span>Task completion</span>

          <span>{progress}%</span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#edf0f5]">
          <div
            className="h-full bg-[#2448d8]"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>

        <p className="mt-2 text-xs text-[#778090]">
          {completed} of {tasks.length} tasks submitted
        </p>
      </section>

      <h2 className="mt-7 mb-4 text-lg font-bold">
        Assigned tasks
      </h2>

      {!tasks.length && (
        <EmptyState>
          Your mentor has not assigned any tasks yet.
        </EmptyState>
      )}

      <div className="grid gap-4">
        {tasks.map((task) => (
          <article key={task.id} className={card}>
            <div className="flex flex-wrap justify-between gap-3">
              <h3 className="font-bold">
                {task.title}
              </h3>

              <span className="text-xs text-[#778090]">
                Due {task.due}
              </span>
            </div>

            {task.submittedOn ? (
              <div className="mt-4 rounded-lg bg-emerald-50 p-4">
                <p className="text-xs font-bold text-emerald-700">
                  Submitted on{" "}
                  {shortDate(task.submittedOn)}
                </p>

                <p className="mt-2 wrap-break-word text-sm text-[#596274]">
                  {task.note}
                </p>
              </div>
            ) : (
              <form
                className="mt-4"
                onSubmit={(event) =>
                  submitTask(event, task.id)
                }
              >
                <textarea
                  name="note"
                  rows={4}
                  className={input}
                  required
                  maxLength={1500}
                  placeholder="Describe your completed work or paste your project link."
                />

                <button
                  className={`${primary} mt-3`}
                  disabled={busy}
                >
                  Submit work
                </button>
              </form>
            )}
          </article>
        ))}
      </div>

      <section className={`${card} mt-6`}>
        <h2 className="text-lg font-bold">
          Mentor feedback
        </h2>

        {placement.feedback ? (
          <>
            <p className="mt-3 text-sm text-[#596274]">
              {placement.feedback}
            </p>

            <p className="mt-4 font-bold text-[#158063]">
              Grade · {placement.grade}
            </p>
          </>
        ) : (
          <p className="mt-3 text-sm text-[#778090]">
            Mentor feedback will appear here.
          </p>
        )}
      </section>
    </>
  );
}

// ========================================
// 6. HELP CENTRE
// ========================================

export function HelpCentre() {
  const {
    tickets,
    change,
    busy,
    reload,
  } = useOutletContext();

  async function submitTicket(event) {
    event.preventDefault();

    const element = event.currentTarget;

    const form = new FormData(element);

    const result = await change(
      "/tickets",

      "POST",

      {
        message: form.get("message"),
      },
    );

    if (result) {
      element.reset();
    }
  }

  const questions = [
    {
      question: "How do I apply for an internship?",

      answer:
        "Open Explore internships, choose a role and submit your application.",
    },

    {
      question: "How can I update my CV?",

      answer:
        "Open My profile and select CV & documents.",
    },

    {
      question: "When will my workspace appear?",

      answer:
        "Your workspace becomes available after an organisation selects you.",
    },

    {
      question: "Can I withdraw an application?",

      answer:
        "You can withdraw before selection. A withdrawn application cannot be submitted again for the same listing.",
    },
  ];

  return (
    <>
      <PageHeader
        heading="Help centre"
        description="Find answers or contact the InternHub support team."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={card}>
          <h2 className="mb-4 font-bold">
            Frequently asked questions
          </h2>

          {questions.map((item) => (
            <details
              key={item.question}
              className="border-b border-[#e7e9ef] py-4"
            >
              <summary className="cursor-pointer text-sm font-bold">
                {item.question}
              </summary>

              <p className="mt-3 text-sm leading-6 text-[#778090]">
                {item.answer}
              </p>
            </details>
          ))}
        </section>

        <section className={card}>
          <h2 className="mb-4 font-bold">
            Submit a support ticket
          </h2>

          <form onSubmit={submitTicket}>
            <textarea
              name="message"
              rows={7}
              maxLength={1500}
              required
              className={input}
              placeholder="Describe your issue..."
            />

            <button
              className={`${primary} mt-4`}
              disabled={busy}
            >
              Submit ticket
            </button>
          </form>
        </section>
      </div>

      <div className="mt-7 mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">
          My support tickets
        </h2>

        <button
          className={secondary}
          onClick={reload}
        >
          Refresh
        </button>
      </div>

      {!tickets.length && (
        <EmptyState>
          You have no support tickets.
        </EmptyState>
      )}

      <div className="grid gap-4">
        {tickets.map((ticket) => (
          <article key={ticket._id} className={card}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <strong className="text-xs">
                {shortDate(ticket.createdAt)}
              </strong>

              <StatusBadge status={ticket.status} />
            </div>

            <p className="mt-4 wrap-break-word text-sm text-[#596274]">
              {ticket.message}
            </p>

            {ticket.reply && (
              <div className="mt-4 rounded-lg bg-[#eef1ff] p-4">
                <p className="text-xs font-bold text-[#2448d8]">
                  Support team
                </p>

                <p className="mt-2 text-sm text-[#596274]">
                  {ticket.reply}
                </p>
              </div>
            )}

            {ticket.status !== "Closed" && (
              <button
                className={`${secondary} mt-4`}
                disabled={busy}
                onClick={() =>
                  change(
                    `/tickets/${ticket._id}/close`,
                    "POST",
                  )
                }
              >
                Close ticket
              </button>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
