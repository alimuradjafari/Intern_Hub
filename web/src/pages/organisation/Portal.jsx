import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Link,
  Outlet,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router";

import {
  LayoutGrid,
  BriefcaseBusiness,
  Users,
  FileText,
  Building2,
  Clock,
  Check,
  Plus,
  ChevronRight,
  UserRound,
  Ellipsis,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import DashboardHeader from "../../components/dashboard/DashboardHeader";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import Footer from "../../components/Footer";

import { colors, initials } from "../../data/organisation";
import { useAuth } from "../../auth/AuthProvider";
import { organisationRequest } from "../../organisation/client";

import {
  Heading,
  Stats,
  Field,
  Badge,
  Modal,
  Pages,
  Tools,
  card,
  blue,
  outline,
  link,
} from "./UI";


// ==================================================
// ORGANISATION NAVIGATION
// ==================================================

const nav = [
  ["Overview", "overview", LayoutGrid],
  [
    "Internship postings",
    "internships",
    BriefcaseBusiness,
  ],
  ["Applicants", "applicants", Users],
  ["Intern workspace", "workspace", FileText],
  ["Organisation profile", "profile", Building2],
].map(([label, path, icon]) => ({
  label,
  path,
  icon,
}));


// ==================================================
// SHARED FUNCTIONS
// ==================================================

const stages = [
  "Submitted",
  "In review",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

const pending = (person) =>
  ["Submitted", "In review"].includes(person.status);

const replace = (list, item) =>
  list.map((entry) =>
    entry.id === item.id ? item : entry,
  );

const date = (value) =>
  value
    ? new Date(
        value + "T12:00:00",
      ).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Not scheduled";


// ==================================================
// ORGANISATION LAYOUT
// ==================================================

export function OrganisationLayout() {
  const { session, renew } = useAuth();
  const [data, setData] = useState(null);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");

  const call = useCallback(
    async (...args) => {
      try {
        return await organisationRequest(
          session.accessToken,
          ...args,
        );
      } catch (requestError) {
        if (requestError.status !== 401) throw requestError;

        const fresh = await renew();
        if (!fresh) throw requestError;
        return organisationRequest(fresh.accessToken, ...args);
      }
    },
    [session, renew],
  );

  useEffect(() => {
    let activeRequest = true;

    call().then(
      (result) => {
        if (activeRequest) setData(result);
      },
      (requestError) => {
        if (activeRequest) setError(requestError.message);
      },
    );

    return () => {
      activeRequest = false;
    };
  }, [call]);

  if (!data) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#f7f8fb] p-8 text-center text-[#172033]">
        <p role={error ? "alert" : "status"}>
          {error || "Loading organisation portal..."}
        </p>
      </div>
    );
  }

  const { company, jobs, people, activity } = data;

  const active = jobs.filter(
    (job) => job.status === "Published",
  );

  const waiting = people.filter(pending).length;

  function open(title, content, save, button) {
    setModal(
      title
        ? {
            title,
            content,
            save,
            button,
          }
        : null,
    );
  }

  async function change(patch, text, detail) {
    try {
      const result = await call(
        "/state",
        "PATCH",
        patch,
      );

      setData({
        ...result,
        activity: [[text, detail], ...result.activity],
      });
      setError("");
      return null;
    } catch (requestError) {
      setError(requestError.message);
      return requestError.message;
    }
  }

  // CREATE OR EDIT AN INTERNSHIP

  function edit(job = {}) {
    open(
      job.id == null
        ? "Create internship"
        : "Edit internship",

      <>
        <Field
          label="Internship title"
          name="title"
          value={job.title}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Department"
            name="department"
            value={job.department}
          />

          <Field
            label="Location"
            name="location"
            value={job.location || "Lahore"}
          />

          <Field
            label="Duration"
            name="duration"
            value={job.duration || "12 weeks"}
          />

          <Field
            label="Work type"
            name="mode"
            options={[
              "Hybrid",
              "Remote",
              "On-site",
            ]}
            value={job.mode || "Hybrid"}
          />

          <Field
            label="Deadline"
            type="date"
            name="deadline"
            value={job.deadline}
            optional
          />

          <Field
            label="Status"
            name="status"
            options={[
              "Draft",
              "Published",
              "Closed",
            ]}
            value={job.status || "Draft"}
          />
        </div>

        <Field
          label="Skills"
          name="skills"
          value={job.skills}
        />

        <Field
          label="Description"
          type="area"
          name="description"
          value={job.description}
        />
      </>,

      async (values) => {
        if (
          values.status === "Published" &&
          !values.deadline
        ) {
          return "Choose a deadline before publishing.";
        }

        const item = {
          ...values,
          id: job.id ?? jobs.length,
        };

        return change(
          {
            jobs:
              job.id == null
                ? [item, ...jobs]
                : replace(jobs, item),
          },
          item.title,
          item.status,
        );
      },

      "Save posting",
    );
  }

  return (
    <div className="min-h-dvh bg-[#f7f8fb] text-[#172033]">
      <DashboardSidebar items={nav} />

      <div className="min-w-0 lg:ml-63">
        <DashboardHeader
          items={nav}
          name={company.name}
          initials={initials(company.name)}
          role="Organisation"
          notice={activity[0].join(" · ")}
        />

        <main className="mx-auto max-w-400 px-5 pt-6 sm:px-7 lg:px-9.5 lg:pt-8.5">
          {error && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}
          <Outlet
            context={{
              ...data,
              active,
              waiting,
              open,
              change,
              edit,
            }}
          />

          <Footer portal />
        </main>
      </div>

      {modal && (
        <Modal
          model={modal}
          close={() => setModal(null)}
        />
      )}
    </div>
  );
}


// ==================================================
// PAGE 1 — OVERVIEW
// ==================================================

export function Overview() {
  const {
    company,
    active,
    people,
    waiting,
    interns,
    edit,
    activity,
    open,
  } = useOutletContext();

  const navigate = useNavigate();

  const go = (path) => () =>
    navigate("../" + path);

  const create = () => edit();

  const review = go(
    "applicants?stage=Awaiting+review",
  );

  const actions = [
    [
      Plus,
      "Create internship",
      "Publish a new opportunity",
      create,
    ],
    [
      Users,
      "Review applicants",
      waiting + " candidates need review",
      review,
    ],
    [
      FileText,
      "Manage intern tasks",
      "6 tasks due this week",
      go("workspace"),
    ],
  ];

  return (
    <>
      <Heading
        tag="Organisation portal"
        title={"Welcome back, " + company.name}
        sub="Review your hiring pipeline and active internship programme."
      >
        <button
          className={blue}
          onClick={create}
        >
          <Plus size={17} />
          Create internship
        </button>
      </Heading>

      <Stats
        rows={[
          [
            BriefcaseBusiness,
            "Active postings",
            active.length,
            "2 closing soon",
            go("internships?status=Published"),
          ],
          [
            Users,
            "Total applicants",
            people.length,
            "+18 this week",
            go("applicants"),
          ],
          [
            Clock,
            "To review",
            waiting,
            "Needs attention",
            review,
          ],
          [
            Check,
            "Active interns",
            interns.length,
            "Across 4 teams",
            go("workspace"),
          ],
        ]}
      />

      <div className="grid gap-4.25 md:grid-cols-2">
        {["Quick actions", "Recent activity"].map(
          (title, i) => (
            <section
              key={title}
              className={card + " p-5"}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] leading-5.25 font-bold">
                  {title}
                </h2>

                {i === 1 && (
                  <button
                    className={link + " text-[10px]"}
                    onClick={() =>
                      open(
                        title,
                        activity.map(
                          ([a, b], k) => (
                            <p key={k}>
                              <b>{a}</b>
                              <br />
                              {b}
                            </p>
                          ),
                        ),
                      )
                    }
                  >
                    View all
                  </button>
                )}
              </div>

              <p className="mt-1 mb-3.5 text-[10px] text-[#8c93a1]">
                {i
                  ? "Latest updates from your organisation."
                  : "Jump back into your most common tasks."}
              </p>

              {(i
                ? activity.slice(0, 3)
                : actions
              ).map((row, k) => {
                const [Icon, a, b, click] = i
                  ? [
                      [UserRound, Check, Clock][k],
                      ...row,
                    ]
                  : row;

                const Tag = i ? "div" : "button";

                return (
                  <Tag
                    key={k}
                    onClick={click}
                    className={
                      "flex min-h-16.25 w-full items-center gap-3 border-b border-[#eef0f4] text-left last:border-0 " +
                      (!i
                        ? "cursor-pointer hover:text-[#2448d8]"
                        : "")
                    }
                  >
                    <span
                      className={
                        "grid size-9 shrink-0 place-items-center rounded-[10px] " +
                        colors[i ? 0 : [0, 1, 3][k]]
                      }
                    >
                      <Icon size={17} />
                    </span>

                    <span className="grid gap-1 text-xs wrap-anywhere lg:text-[10px]">
                      <b>{a}</b>

                      <small className="text-[#858c99]">
                        {b}
                      </small>
                    </span>

                    {!i && (
                      <ChevronRight
                        className="ml-auto text-gray-400"
                        size={15}
                      />
                    )}
                  </Tag>
                );
              })}
            </section>
          ),
        )}
      </div>
    </>
  );
}


// ==================================================
// CSV EXPORT
// ==================================================

function exportCSV(rows) {
  const cell = (value) =>
    '"' +
    String(value)
      .replace(/^([=+@-])/, "'$1")
      .replaceAll('"', '""') +
    '"';

  const csv = [
    ["Candidate", "Role", "Match", "Stage"],
    ...rows,
  ]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");

  const anchor = document.createElement("a");

  anchor.href = URL.createObjectURL(
    new Blob([csv], {
      type: "text/csv;charset=utf-8",
    }),
  );

  anchor.download = "internhub-applicants.csv";

  anchor.click();

  setTimeout(
    () => URL.revokeObjectURL(anchor.href),
    1000,
  );
}


// ==================================================
// PAGE 2 AND PAGE 3
// INTERNSHIP POSTINGS AND APPLICANTS
// ==================================================

export function Recruitment({
  applicants = false,
}) {
  const {
    jobs,
    people,
    waiting,
    change,
    open,
    edit,
  } = useOutletContext();

  const [params, setParams] = useSearchParams();

  const get = (key) => params.get(key) || "";

  function filter(key, value) {
    const next = new URLSearchParams(params);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    setParams(next, { replace: true });
  }

  const q = get("q").trim().toLowerCase();

  const role = (person) =>
    jobs.find((job) => job.id === person.job)
      .title;

  const stage = get("stage");

  // FILTER APPLICANTS

  const candidates = people.filter(
    (person) =>
      (
        person.name +
        " " +
        role(person)
      )
        .toLowerCase()
        .includes(q) &&
      (!get("job") ||
        String(person.job) === get("job")) &&
      (!stage ||
        (stage === "Awaiting review"
          ? pending(person)
          : person.status === stage)),
  );

  // FILTER INTERNSHIP POSTINGS

  const postings = jobs.filter(
    (job) =>
      (
        job.title +
        " " +
        job.department +
        " " +
        job.skills
      )
        .toLowerCase()
        .includes(q) &&
      (!get("dept") ||
        job.department === get("dept")) &&
      (!get("status") ||
        job.status === get("status")),
  );

  const rows = applicants
    ? candidates
    : postings;

  const pairs = (array) =>
    array.map((item) => [item, item]);

  const filters = applicants
    ? [
        [
          "job",
          "All roles",
          jobs.map((job) => [
            job.id,
            job.title,
          ]),
          get("job"),
        ],
        [
          "stage",
          "All statuses",
          pairs([
            "Awaiting review",
            ...stages,
          ]),
          stage,
        ],
      ]
    : [
        [
          "dept",
          "Department",
          pairs([
            ...new Set(
              jobs.map((job) => job.department),
            ),
          ]),
          get("dept"),
        ],
      ];

  // REVIEW AN APPLICATION

  function review(person) {
    open(
      "Review application",

      <>
        <b>{person.name}</b>

        <p>{person.study}</p>

        <p>
          {role(person)} · {person.match}% match
        </p>

        <Field
          name="status"
          label="Stage"
          options={stages}
          value={person.status}
        />

        <Field
          name="interview"
          label="Interview time (optional)"
          type="datetime-local"
          value={person.interview}
          optional
        />

        <Field
          name="notes"
          label="Review notes (optional)"
          type="area"
          value={person.notes}
          optional
        />
      </>,

      (values) => {
        change(
          {
            people: replace(people, {
              ...person,
              ...values,
            }),
          },
          person.name,
          role(person) + " · " + values.status,
        );
      },
    );
  }

  const titles = applicants
    ? [
        "Candidate",
        "Applied for",
        "Eligibility",
        "Stage",
        "",
      ]
    : [
        "Internship",
        "Department",
        "Status",
        "Applicants",
        "Deadline",
        "",
      ];

  const grid =
    "grid items-center gap-3 px-4.5 " +
    (applicants
      ? "grid-cols-[1fr_.9fr_.47fr_.5fr_65px]"
      : "grid-cols-[2fr_1fr_.8fr_.65fr_1fr_25px]");

  return (
    <>
      {applicants ? (
        <Heading
          tag="Candidate pipeline"
          title="Applicants"
          sub="Review candidates, compare eligibility and move applications forward."
        >
          <button
            disabled={!rows.length}
            className={
              blue + " disabled:opacity-50"
            }
            onClick={() =>
              exportCSV(
                candidates.map((person) => [
                  person.name,
                  role(person),
                  person.match + "%",
                  person.status,
                ]),
              )
            }
          >
            <FileText size={17} />
            Export applicants
          </button>
        </Heading>
      ) : (
        <Heading
          tag="Recruitment"
          title="Internship postings"
          sub="Create, publish and manage opportunities for your teams."
        >
          <button
            className={blue}
            onClick={() => edit()}
          >
            <Plus size={17} />
            Create internship
          </button>
        </Heading>
      )}

      <section
        className={card + " overflow-hidden"}
      >
        {applicants ? (
          <div className="grid grid-cols-2 gap-y-3 border-b border-[#e7e9ef] p-4.5 sm:grid-cols-4">
            {[
              "Total applicants",
              "Awaiting review",
              "Shortlisted",
              "Interviews",
            ].map((text, i) => (
              <div
                key={text}
                className="grid gap-0.75 border-l border-[#e7e9ef] pl-4.5 first:border-0 first:pl-0"
              >
                <strong className="font-heading text-lg leading-6 font-extrabold">
                  {
                    [
                      people.length,
                      waiting,
                      people.filter(
                        (person) =>
                          person.status ===
                          "Shortlisted",
                      ).length,
                      people.filter(
                        (person) =>
                          person.status ===
                          "Interview",
                      ).length,
                    ][i]
                  }
                </strong>

                <span className="text-[10px] text-[#788193] lg:text-[8px]">
                  {text}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex overflow-x-auto border-b border-[#e7e9ef] px-4.5">
            {[
              "",
              "Published",
              "Draft",
              "Closed",
            ].map((status) => (
              <button
                key={status}
                aria-pressed={
                  get("status") === status
                }
                onClick={() =>
                  filter("status", status)
                }
                className="shrink-0 cursor-pointer border-b-2 border-transparent px-3.25 py-4.25 text-[10px] font-semibold text-[#7c8493] aria-pressed:border-[#2448d8] aria-pressed:text-[#2448d8]"
              >
                {status === "Draft"
                  ? "Drafts"
                  : status || "All postings"}
              </button>
            ))}
          </div>
        )}

        <Tools
          placeholder={
            applicants
              ? "Search by candidate or role..."
              : "Search internships..."
          }
          query={get("q")}
          change={filter}
          filters={filters}
          count={
            rows.length +
            (applicants
              ? " candidates"
              : " postings")
          }
        />

        <div className="overflow-x-auto">
          <div
            className={
              grid +
              " h-9.5 min-w-175 bg-[#fafbfc] text-[8px] font-bold tracking-wider text-[#858c99] uppercase"
            }
          >
            {titles.map((title) => (
              <span key={title}>{title}</span>
            ))}
          </div>

          <Pages
            key={params.toString()}
            items={rows}
            render={(row) => {
              const applicantCount = applicants
                ? 0
                : people.filter(
                    (person) =>
                      person.job === row.id,
                  ).length;

              return (
                <div
                  key={row.id}
                  className={
                    grid +
                    " min-h-16.25 min-w-175 border-t border-[#e7e9ef] py-2 text-[9px] wrap-anywhere text-[#687085] [&_b]:text-[10px] [&_b]:text-[#172033]"
                  }
                >
                  {applicants ? (
                    <>
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#eef1ff] font-bold text-[#3850b0]">
                          {initials(row.name)}
                        </span>

                        <div className="grid gap-1">
                          <b>{row.name}</b>

                          <small>
                            {row.study}
                          </small>
                        </div>
                      </div>

                      <span>{role(row)}</span>

                      <strong className="text-[10px] text-[#13815d]">
                        {row.match}% match
                      </strong>

                      <Badge text={row.status} />

                      <button
                        className={
                          outline + " px-0!"
                        }
                        onClick={() =>
                          review(row)
                        }
                      >
                        Review
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="grid gap-1">
                        <b>{row.title}</b>

                        <small>
                          {row.duration} ·{" "}
                          {row.mode}
                        </small>
                      </div>

                      <span>
                        {row.department}
                      </span>

                      <Badge text={row.status} />

                      <Link
                        className={link}
                        to={
                          "../applicants?job=" +
                          row.id
                        }
                      >
                        {applicantCount || "—"}
                      </Link>

                      <span>
                        {date(row.deadline)}
                      </span>

                      <button
                        className="cursor-pointer py-2"
                        aria-label={
                          "Edit " + row.title
                        }
                        onClick={() => edit(row)}
                      >
                        <Ellipsis size={16} />
                      </button>
                    </>
                  )}
                </div>
              );
            }}
          />
        </div>
      </section>
    </>
  );
}


// ==================================================
// PAGE 4 — INTERN WORKSPACE
// ==================================================

export function Workspace() {
  const {
    interns,
    tasks,
    open,
    change,
  } = useOutletContext();

  const [params, set] = useSearchParams();

  const id = params.get("intern");

  const intern = interns.find(
    (item) => String(item.id) === id,
  );

  const assigned = tasks.filter(
    (task) => task.owner === intern?.id,
  );

  const pendingTasks = tasks.filter(
    (task) => task.status === "Submitted",
  );

  const ongoing = tasks.filter((task) =>
    ["Open", "Changes requested"].includes(
      task.status,
    ),
  );

  const average = Math.round(
    interns.reduce(
      (sum, item) => sum + item.progress,
      0,
    ) / interns.length,
  );

  // ASSIGN A NEW TASK

  function assign() {
    open(
      "Assign task",

      <>
        <Field
          name="person"
          label="Intern"
          options={interns.map(
            (item) => item.name,
          )}
          value={
            intern?.name || interns[0].name
          }
        />

        <Field
          name="title"
          label="Task title"
        />

        <Field
          name="due"
          label="Due date"
          type="date"
        />

        <Field
          name="note"
          label="Instructions"
          type="area"
        />
      </>,

      ({ person, ...data }) => {
        const owner = interns.find(
          (item) => item.name === person,
        ).id;

        change(
          {
            tasks: [
              {
                ...data,
                owner,
                status: "Open",
                id: tasks.length,
              },
              ...tasks,
            ],
          },
          "Task assigned",
          person + " · " + data.title,
        );

        set({ intern: String(owner) });
      },

      "Assign task",
    );
  }

  // UPDATE INTERN PROGRESS

  function evaluate(item) {
    open(
      "Update placement",

      <>
        <b>{item.name}</b>

        <Field
          name="mentor"
          label="Mentor"
          value={item.mentor}
        />

        <Field
          name="progress"
          label="Progress (%)"
          type="number"
          value={item.progress}
        />

        <Field
          name="feedback"
          label="Mentor feedback"
          type="area"
          value={item.feedback}
          optional
        />
      </>,

      (data) => {
        const progress = Number(data.progress);

        if (
          progress < 0 ||
          progress > 100
        ) {
          return "Enter a percentage from 0 to 100.";
        }

        change(
          {
            interns: replace(interns, {
              ...item,
              ...data,
              progress,
            }),
          },
          "Placement updated",
          item.name,
        );
      },
    );
  }

  // REVIEW TASK SUBMISSION

  function review(task) {
    open(
      task.title,

      <>
        <p>{task.note}</p>

        <Field
          name="status"
          label="Decision"
          options={[
            "Approved",
            "Changes requested",
          ]}
          value="Approved"
        />

        <Field
          name="feedback"
          label="Feedback"
          type="area"
        />
      </>,

      (data) => {
        change(
          {
            tasks: replace(tasks, {
              ...task,
              ...data,
            }),
          },
          data.status,
          task.title,
        );
      },
    );
  }

  function list(title, rows) {
    open(
      title,

      rows.length
        ? rows.map((task) => (
            <Link
              key={task.id}
              className={link}
              to={"?intern=" + task.owner}
              onClick={() => open(null)}
            >
              {interns[task.owner].name}
              {" · "}
              {task.title}
            </Link>
          ))
        : "No tasks in this list.",
    );
  }

  return (
    <>
      <Heading
        tag="Active programme"
        title="Intern workspace"
        sub="Assign work, review submissions and monitor intern progress."
      >
        <button
          className={blue}
          onClick={assign}
        >
          <Plus size={17} />
          Assign task
        </button>
      </Heading>

      <Stats
        rows={[
          [
            Users,
            "Active interns",
            interns.length,
            "Across 4 teams",
            () =>
              open(
                "Active interns",
                interns.map((item) => (
                  <p key={item.id}>
                    {item.name} · {item.role}
                  </p>
                )),
              ),
          ],
          [
            FileText,
            "Open tasks",
            ongoing.length,
            "6 due this week",
            () => list("Open tasks", ongoing),
          ],
          [
            Clock,
            "Submissions to review",
            pendingTasks.length,
            "2 overdue reviews",
            () =>
              list(
                "Submissions to review",
                pendingTasks,
              ),
          ],
          [
            Check,
            "Average completion",
            average + "%",
            "+4% this month",
            () =>
              open(
                "Placement progress",
                interns.map((item) => (
                  <p key={item.id}>
                    {item.name} · {item.progress}%
                  </p>
                )),
              ),
          ],
        ]}
      />

      {intern ? (
        <section
          className={
            card + " grid gap-4 p-5 text-sm"
          }
        >
          <button
            className={link}
            onClick={() => set({})}
          >
            ← All interns
          </button>

          <h2 className="text-lg font-bold">
            {intern.name} · {intern.progress}%
          </h2>

          <p>
            {intern.role} · Mentor {intern.mentor}
          </p>

          <p className="wrap-anywhere">
            {intern.feedback}
          </p>

          <button
            className={outline + " w-fit"}
            onClick={() => evaluate(intern)}
          >
            Update placement
          </button>

          {assigned.map((task) => (
            <article
              key={task.id}
              className="grid gap-2 border-t border-gray-100 pt-4 text-xs wrap-anywhere"
            >
              <b>
                {task.title} · Due{" "}
                {date(task.due)}
              </b>

              <Badge text={task.status} />

              <p>{task.note}</p>

              {task.feedback && (
                <p>
                  Feedback · {task.feedback}
                </p>
              )}

              {task.status === "Submitted" && (
                <button
                  className={link}
                  onClick={() => review(task)}
                >
                  Review submission
                </button>
              )}
            </article>
          ))}
        </section>
      ) : (
        <Pages
          items={interns}
          grid="grid gap-3.5 md:grid-cols-2"
          render={(item) => (
            <article
              key={item.id}
              className={
                card +
                " p-4.5 text-[10px] lg:text-[8px]"
              }
            >
              <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.75">
                <span className="grid size-9.75 place-items-center rounded-[9px] bg-[#e7ecff] text-[10px] font-bold text-[#3048af]">
                  {initials(item.name)}
                </span>

                <div>
                  <h3 className="text-[11px] font-bold">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-[#858c99]">
                    {item.role}
                  </p>
                </div>

                <button
                  className="ml-auto cursor-pointer text-gray-400"
                  aria-label={"Edit " + item.name}
                  onClick={() => evaluate(item)}
                >
                  <Ellipsis size={19} />
                </button>
              </div>

              <p className="my-3 flex justify-between gap-2 text-[#858c99]">
                Mentor

                <b className="text-[9px] wrap-anywhere text-[#172033]">
                  {item.mentor}
                </b>
              </p>

              <p className="flex justify-between text-[#858c99]">
                Placement progress

                <b className="text-[9px] text-[#172033]">
                  {item.progress}%
                </b>
              </p>

              <div className="mt-2 mb-3.75 h-1.5 rounded-full bg-[#eceef3]">
                <div
                  className="h-full rounded-full bg-[#2448d8]"
                  style={{
                    width: item.progress + "%",
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <Badge
                  text={
                    item.progress < 50
                      ? "Needs attention"
                      : "On track"
                  }
                />

                <Link
                  className={link + " text-[9px]"}
                  to={"?intern=" + item.id}
                >
                  Open workspace
                  <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          )}
        />
      )}
    </>
  );
}


// ==================================================
// PAGE 5 — ORGANISATION PROFILE
// ==================================================

const fields = [
  ["name", "Organisation name"],
  ["industry", "Industry"],
  ["size", "Company size"],
  ["city", "Headquarters"],
  ["website", "Website"],
  ["email", "Contact email", "email"],
  ["about", "About the organisation", "area"],
];

export function Profile() {
  const {
    company: c,
    active,
    team,
    open,
    change,
  } = useOutletContext();

  // MANAGE TEAM MEMBERS

  function manage() {
    open(
      "Manage team members",

      <>
        {team.map((member, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-2"
          >
            <span>
              {member.name} · {member.role}
            </span>

            <label>
              <input
                type="checkbox"
                name={"remove" + i}
              />{" "}
              Remove
            </label>
          </div>
        ))}

        <Field
          name="member"
          label="New member name (optional)"
          optional
        />

        <Field
          name="role"
          label="Role"
          options={[
            "Mentor",
            "Recruiter",
            "Manager",
          ]}
          value="Mentor"
        />
      </>,

      (data) => {
        const next = team.filter(
          (_, i) => !data["remove" + i],
        );

        if (data.member) {
          next.push({
            name: data.member,
            role: data.role,
          });
        }

        change(
          { team: next },
          "Team updated",
          next.length + " members",
        );
      },
    );
  }

  // COMPANY INFORMATION FIELDS

  const form = (readOnly) => (
    <div
      key={JSON.stringify(c)}
      className="grid gap-4 sm:grid-cols-2"
    >
      {fields.map(([name, label, type]) => (
        <div
          key={name}
          className={
            type === "area"
              ? "sm:col-span-2"
              : "min-w-0"
          }
        >
          <Field
            name={name}
            label={label}
            type={type}
            readOnly={readOnly}
            value={c[name]}
          />
        </div>
      ))}
    </div>
  );

  return (
    <>
      <Heading
        tag="Organisation"
        title="Organisation profile"
        sub="Manage how your organisation appears to students."
      >
        <button
          className={blue}
          onClick={() =>
            open(
              c.name,

              <>
                <p>
                  {c.industry} · {c.city}
                </p>

                <p>{c.about}</p>

                <p>
                  {c.website} · {c.email}
                </p>

                <b>Active roles</b>

                {active.map((job) => (
                  <p key={job.id}>
                    {job.title} · {job.mode}
                  </p>
                ))}
              </>,
            )
          }
        >
          <Building2 size={17} />

          View public profile
        </button>
      </Heading>

      <div className="grid items-start gap-4.25 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside
          className={
            card +
            " min-h-81.5 overflow-hidden px-5 pb-5 text-center text-[9px] wrap-anywhere"
          }
        >
          <div className="-mx-5 h-19.5 bg-linear-to-br from-[#172256] to-[#425dd3]" />

          <span className="mx-auto -mt-7.75 mb-2.5 grid size-15.75 place-items-center rounded-[13px] border-4 border-white bg-[#2448d8] text-[22px] font-extrabold text-white">
            {c.name[0]}
          </span>

          <h2 className="text-base leading-5.5 font-bold">
            {c.name}
          </h2>

          <p className="text-[#727b8b]">
            {c.industry}
          </p>

          <p className="flex items-center justify-center gap-1 text-[8px] text-[#13815d]">
            <ShieldCheck size={13} />

            Verified organisation
          </p>

          <div className="my-5.5 flex justify-center gap-7 text-[8px]">
            <span>
              <b className="block text-[15px]">
                {active.length}
              </b>

              active roles
            </span>

            <span>
              <b className="block text-[15px]">
                1.2k
              </b>

              followers
            </span>
          </div>

          <button
            className={
              outline +
              " h-9! w-49.5 max-w-full text-[10px]! text-[#2448d8]!"
            }
            onClick={manage}
          >
            Manage team members
          </button>
        </aside>

        <section className={card + " p-5.5"}>
          <div className="mb-11 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] leading-5.25 font-bold">
                Company information
              </h2>

              <p className="my-1 text-[9px] text-[#8c93a1]">
                Public details visible on internships
                and your profile.
              </p>
            </div>

            <button
              className={outline}
              onClick={() =>
                open(
                  "Edit profile",

                  form(false),

                  (company) => {
                    change(
                      { company },
                      "Profile updated",
                      company.name,
                    );
                  },
                )
              }
            >
              Edit profile
            </button>
          </div>

          {form(true)}
        </section>
      </div>
    </>
  );
}


// ==================================================
// HELP CENTRE
// ==================================================

export function Support() {
  return (
    <>
      <Heading
        tag="Help centre"
        title="How can we help?"
        sub="Guides for your organisation."
      />

      <section
        className={
          card +
          " divide-y divide-gray-100 px-5 text-sm"
        }
      >
        {[
          [
            "Publish a role",
            "Create internship, choose Published and set a deadline.",
            "internships",
          ],
          [
            "Review candidates",
            "Filter by stage, open Review and save your decision.",
            "applicants",
          ],
          [
            "Review work",
            "Open an intern’s workspace and choose Review submission.",
            "workspace",
          ],
          [
            "Update your team",
            "Choose Manage team members in the organisation profile.",
            "profile",
          ],
        ].map(([title, text, path]) => (
          <details
            key={path}
            className="py-4"
          >
            <summary className="cursor-pointer font-bold">
              {title}
            </summary>

            <p className="my-2">{text}</p>

            <Link
              className={link}
              to={"../" + path}
            >
              Open page →
            </Link>
          </details>
        ))}
      </section>
    </>
  );
}
