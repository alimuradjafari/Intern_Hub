import { useCallback, useEffect, useState } from "react";

import {
  Link,
  Outlet,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router";

import {
  LayoutGrid,
  ShieldCheck,
  Users,
  FileText,
  Settings,
  Building2,
  BriefcaseBusiness,
  Clock,
  Check,
  ArrowRight,
  Ellipsis,
} from "lucide-react";

import DashboardSidebar from "../components/dashboard/DashboardSidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import Footer from "../components/Footer";

import { initials } from "../data/organisation";
import { internships } from "../data/internships";
import { useAuth } from "../auth/AuthProvider";
import { managementRequest } from "../management/client";

import {
  Heading,
  Stats,
  Field,
  Modal,
  Pages,
  Tools,
  card,
  blue,
  outline,
  link,
} from "./organisation/UI";


// ==================================================
// ADMINISTRATION NAVIGATION
// ==================================================

const nav = [
  [
    "Platform overview",
    "overview",
    LayoutGrid,
  ],
  [
    "Organisation approvals",
    "approvals",
    ShieldCheck,
  ],
  [
    "Users & accounts",
    "users",
    Users,
  ],
  [
    "Content moderation",
    "moderation",
    FileText,
  ],
  [
    "Platform settings",
    "settings",
    Settings,
  ],
].map(([label, path, icon]) => ({
  label,
  path,
  icon,
}));


// ==================================================
// ORGANISATION APPROVAL DATA
// ==================================================

const _approvals = [
  [
    "Quantum Works",
    "Technology",
    "Karachi",
    "28",
    "2h ago",
  ],
  [
    "CareBridge Health",
    "Healthcare",
    "Lahore",
    "28",
    "5h ago",
  ],
  [
    "Northstar Studio",
    "Design",
    "Remote",
    "27",
    "yesterday",
  ],
  [
    "Greenline Energy",
    "Energy",
    "Islamabad",
    "26",
    "2 days ago",
  ],

  ...Array.from({ length: 8 }, (_, i) => [
    "Demo company " + (i + 1),
    "Technology",
    "Lahore",
    25 - i,
    3 + i + " days ago",
  ]),
].map(
  ([name, industry, city, day, age], id) => ({
    id,
    name,
    industry,
    city,
    age,
    date: "Nov " + day + ", 2026",
    status: id === 2 ? "Needs info" : "Pending",
  }),
);


// ==================================================
// USERS AND ACCOUNTS DATA
// ==================================================

const _users = [
  [
    "Ahmed Khan",
    "ahmed.khan@university.edu",
    "Student",
    "Nov 28, 10:42",
  ],
  [
    "Nexora Labs",
    "careers@nexoralabs.example",
    "Organisation",
    "Nov 28, 09:18",
  ],
  [
    "Sara Malik",
    "sara.malik@university.edu",
    "Student",
    "Nov 27, 18:03",
  ],
  [
    "Vertex AI",
    "people@vertex.example",
    "Organisation",
    "Nov 25, 11:27",
  ],

  ...Array.from({ length: 3027 }, (_, i) => {
    const role =
      i < 182 ? "Organisation" : "Student";

    return [
      "Demo " + role + " " + (i + 1),
      "demo" + i + "@internhub.example",
      role,
      "Nov 24, 10:00",
    ];
  }),
].map(
  ([name, email, role, last], id) => ({
    id,
    name,
    email,
    role,
    last,
    status:
      id >= 3 && id < 12
        ? "Suspended"
        : "Active",
  }),
);


// ==================================================
// MODERATION REPORTS
// ==================================================

const _reports = [
  [
    "High",
    "Spam or misleading listing",
    "Junior Developer Internship · Orbitex Digital",
    "2h ago",
  ],
  [
    "Medium",
    "Unclear compensation details",
    "Marketing Intern · BrightPath Media",
    "5h ago",
  ],
  [
    "Low",
    "Expired opportunity still active",
    "Data Analyst Intern · Corelytics",
    "yesterday",
  ],
  [
    "High",
    "Application fee requested",
    "Demo listing A",
    "yesterday",
  ],
  [
    "High",
    "False company details",
    "Demo listing B",
    "2 days ago",
  ],
  [
    "Medium",
    "Appeal against removal",
    "Demo listing C",
    "2 days ago",
  ],
  [
    "Low",
    "Appeal against warning",
    "Demo listing D",
    "3 days ago",
  ],
].map(
  ([priority, title, subject, age], i) => ({
    id: "IH-" + (2084 + i),
    priority,
    title,
    subject,
    age,
    appeal: i >= 5,
    status: "Open",
  }),
);


// ==================================================
// SHARED CONSTANTS
// ==================================================

const services = [
  "Auth",
  "Internship",
  "Application",
  "Eligibility",
];

const count = (number) =>
  number.toLocaleString("en-US");

const pair = (list) =>
  list.map((item) => [item, item]);

const small =
  outline +
  " h-7! px-2.5! text-[10px]! text-[#2448d8]!";

const heading =
  "text-[15px] font-bold";

const muted =
  "mt-1 text-[10px] text-[#858c99]";

const avatar =
  "grid size-8 shrink-0 place-items-center rounded-lg bg-[#eef1ff] text-[10px] font-bold text-[#3850b0]";


// ==================================================
// STATUS BADGE
// ==================================================

function Badge({ text }) {
  const color = [
    "Pending",
    "Medium",
    "Invited",
  ].includes(text)
    ? "bg-amber-50 text-amber-700"
    : ["High", "Rejected"].includes(text)
      ? "bg-red-50 text-red-700"
      : [
            "Active",
            "Approved",
            "All operational",
            "Upheld",
          ].includes(text)
        ? "bg-emerald-50 text-emerald-700"
        : "bg-gray-100 text-gray-600";

  return (
    <span
      className={
        "w-fit rounded-full px-2 py-1 text-[10px] font-bold " +
        color
      }
    >
      {text}
    </span>
  );
}


// ==================================================
// ADMINISTRATION LAYOUT
// ==================================================

export function AdminLayout() {
  const { session, renew } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const [modal, setModal] = useState(null);

  const [notice, setNotice] = useState(
    "Administration data is loading.",
  );

  const call = useCallback(async (...args) => {
    try { return await managementRequest(session.accessToken, ...args); }
    catch (requestError) {
      if (requestError.status !== 401) throw requestError;
      const fresh = await renew();
      if (!fresh) throw requestError;
      return managementRequest(fresh.accessToken, ...args);
    }
  }, [session, renew]);

  useEffect(() => {
    let active = true;
    call()
      .then((value) => {
        if (!active) return;
        setData(value);
        const count = value.approvals.filter((item) => ["Pending", "Needs info"].includes(item.status)).length;
        setNotice(`${count} organisations awaiting review.`);
      })
      .catch((reason) => active && setError(reason.message));
    return () => { active = false; };
  }, [call]);

  if (!data) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#f7f8fb] px-6 text-center text-sm text-[#687085]">
        {error || "Loading administration portal..."}
      </div>
    );
  }

  const pending = data.approvals.filter(
    (item) =>
      ["Pending", "Needs info"].includes(
        item.status,
      ),
  );

  const active = data.reports.filter(
    (report) => report.status === "Open",
  );

  const students = data.users.filter(
    (user) => user.role === "Student",
  ).length;

  const orgs = data.users.filter(
    (user) => user.role === "Organisation",
  ).length;

  const high = active.filter(
    (report) => report.priority === "High",
  ).length;

  function open(title, content, save, button) {
    setModal({
      title,
      content,
      save,
      button,
    });
  }

  async function update(key, value, message) {
    setError("");
    let next;
    if (key === "settings") {
      next = await call("/settings", "PUT", value);
    } else {
      const before = new Map(data[key].map((item) => [item.id, item]));
      const changed = value.find((item) => before.has(item.id) && JSON.stringify(before.get(item.id)) !== JSON.stringify(item));
      if (!changed) {
        setData((old) => ({ ...old, [key]: value }));
        setNotice(message);
        return;
      }
      const path = key === "approvals"
        ? `/approvals/${changed.id}`
        : key === "reports"
          ? `/reports/${changed.id}`
          : `/accounts/${changed.role}/${changed.id}`;
      next = await call(path, "PATCH", changed);
    }
    setData(next);
    setNotice(message);
  }

  // SHARED REVIEW FUNCTION

  function decide(
    key,
    row,
    options,
    choice = row.status,
  ) {
    open(
      row.name || row.title,

      <>
        <p>
          {row.email ||
            row.subject ||
            row.industry + " · " + row.city}
        </p>

        {key === "approvals" && (
          <p>
            Demo document count: 3. No verification
            files are attached.
          </p>
        )}

        <Field
          label="Status"
          name="status"
          options={options}
          value={choice}
        />

        <Field
          label="Decision notes"
          name="notes"
          type="area"
          value={row.notes}
          optional
        />
      </>,

      async (values) => {
        const next = data[key].map((item) =>
          item.id === row.id
            ? {
                ...row,
                ...values,
              }
            : item,
        );

        await update(
          key,
          next,
          (row.name || row.id) +
            " · " +
            values.status,
        );
      },
    );
  }

  function review(row) {
    decide(
      "approvals",
      row,
      [
        "Pending",
        "Needs info",
        "Approved",
        "Rejected",
      ],
    );
  }

  return (
    <div className="min-h-dvh bg-[#f7f8fb] text-[#172033]">
      <DashboardSidebar items={nav} />

      <div className="min-w-0 lg:ml-63">
        <DashboardHeader
          items={nav}
          name="Platform Admin"
          role="Administrator"
          initials="AD"
          notice={notice}
        />

        <main className="mx-auto max-w-400 px-5 pt-6 sm:px-7 lg:px-9.5 lg:pt-8.5">
          <Outlet
            context={{
              ...data,
              pending,
              active,
              students,
              orgs,
              high,
              open,
              update,
              decide,
              review,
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
// PAGE 1 — PLATFORM OVERVIEW
// ==================================================

export function AdminOverview() {
  const {
    students,
    orgs,
    pending,
    active,
    high,
    review,
  } = useOutletContext();

  const navigate = useNavigate();

  const go = (path) => () =>
    navigate("../" + path);

  // EXPORT PLATFORM REPORT

  function download() {
    const csv = [
      ["Demo metric", "Count"],
      ["Students", students],
      ["Organisations", orgs],
      ["Awaiting review", pending.length],
      ["Live internships", 326],
      ["Open reports", active.length],
      ["High priority", high],
    ]
      .map((row) => row.join(","))
      .join("\r\n");

    const anchor =
      document.createElement("a");

    anchor.href = URL.createObjectURL(
      new Blob([csv], {
        type: "text/csv",
      }),
    );

    anchor.download =
      "internhub-admin-demo.csv";

    anchor.click();

    setTimeout(
      () => URL.revokeObjectURL(anchor.href),
      1000,
    );
  }

  return (
    <>
      <Heading
        tag="Administration"
        title="Platform overview"
        sub="Monitor platform activity, trust and operational health."
      >
        <button
          className={
            outline +
            " inline-flex items-center gap-2"
          }
          onClick={download}
        >
          <FileText size={16} />

          Export report
        </button>
      </Heading>

      <Stats
        rows={[
          [
            Users,
            "Students",
            count(students),
            "+124 this month",
            go("users?role=Student"),
          ],
          [
            Building2,
            "Organisations",
            orgs,
            pending.length + " awaiting review",
            go("approvals"),
          ],
          [
            BriefcaseBusiness,
            "Live internships",
            326,
            "94% verified",
            go("internships"),
            3,
          ],
          [
            ShieldCheck,
            "Moderation queue",
            active.length,
            high + " high priority",
            go("moderation"),
            2,
          ],
        ]}
      />

      <div className="grid gap-4.25 xl:grid-cols-[2.06fr_1fr]">
        {/* ORGANISATION APPROVALS */}

        <section className={card + " px-5"}>
          <div className="flex items-center justify-between gap-2 py-4.5">
            <div>
              <h2 className={heading}>
                Organisation approvals
              </h2>

              <p className={muted}>
                Profiles awaiting verification.
              </p>
            </div>

            <Link
              className={link + " text-[10px]"}
              to="../approvals"
            >
              View all

              <ArrowRight size={13} />
            </Link>
          </div>

          {!pending.length && (
            <p className="pb-5 text-xs">
              All profiles reviewed.
            </p>
          )}

          {pending.slice(0, 3).map((item) => (
            <div
              key={item.id}
              className="flex min-h-15.5 items-center gap-2.5 border-t border-gray-100 text-[11px]"
            >
              <span className={avatar}>
                {item.name[0]}
              </span>

              <div className="mr-auto">
                <b>{item.name}</b>

                <p className={muted}>
                  {item.industry} · {item.city}
                </p>
              </div>

              <span className="hidden text-[10px] text-gray-500 sm:block">
                Submitted {item.age}
              </span>

              <button
                className={small}
                onClick={() => review(item)}
              >
                Review
              </button>
            </div>
          ))}
        </section>

        {/* SYSTEM STATUS */}

        <aside className={card}>
          <div className="flex items-start justify-between gap-2 px-5 py-4.5">
            <div>
              <h2 className={heading}>
                System status
              </h2>

              <p className={muted}>
                Demo service health.
              </p>
            </div>

            <Badge text="All operational" />
          </div>

          {services.map((service) => (
            <p
              key={service}
              className="flex items-center gap-2 border-t border-gray-100 px-5 py-2.75 text-[11px]"
            >
              <span className="size-1.75 rounded-full bg-emerald-500 ring-3 ring-emerald-50" />

              {service} service

              <b className="ml-auto text-[10px] text-emerald-700">
                Operational
              </b>
            </p>
          ))}
        </aside>
      </div>
    </>
  );
}


// ==================================================
// PAGE 2 — ORGANISATION APPROVALS
// PAGE 3 — USERS AND ACCOUNTS
// ==================================================

export function Directory({
  accounts = false,
}) {
  const {
    users,
    approvals,
    students,
    orgs,
    pending,
    review,
    decide,
    open,
    update,
  } = useOutletContext();

  const [params, set] = useSearchParams();

  const get = (key) => params.get(key) || "";

  function change(key, value) {
    const next = new URLSearchParams(params);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    set(next, { replace: true });
  }

  // SEARCH AND FILTERS

  const filters = accounts
    ? [
        [
          "role",
          "All roles",
          pair([
            "Student",
            "Organisation",
            "Administrator",
          ]),
          get("role"),
        ],
        [
          "status",
          "All statuses",
          pair([
            "Active",
            "Suspended",
            "Invited",
          ]),
          get("status"),
        ],
      ]
    : [
        [
          "industry",
          "All industries",
          pair([
            ...new Set(
              approvals.map(
                (item) => item.industry,
              ),
            ),
          ]),
          get("industry"),
        ],
      ];

  const rows = (
    accounts ? users : approvals
  ).filter(
    (row) =>
      [
        row.name,
        row.email,
        row.city,
        row.industry,
      ]
        .join(" ")
        .toLowerCase()
        .includes(
          get("q").trim().toLowerCase(),
        ) &&
      filters.every(
        ([key]) =>
          !get(key) ||
          row[key] === get(key),
      ),
  );

  // INVITE ADMINISTRATOR

  function invite() {
    open(
      "Invite administrator",

      <>
        <p>
          This preview only creates a demo
          invitation. No email is sent.
        </p>

        <Field
          name="name"
          label="Full name"
        />

        <Field
          name="email"
          label="Email"
          type="email"
        />
      </>,

      (data) => {
        if (
          users.some(
            (user) =>
              user.email.toLowerCase() ===
              data.email.toLowerCase(),
          )
        ) {
          return "Email already in use.";
        }

        const user = {
          ...data,
          id: users.length,
          role: "Administrator",
          status: "Invited",
          last: "Never",
        };

        update(
          "users",
          [user, ...users],
          "Demo invitation created for " +
            data.name,
        );

        set({});
      },

      "Create invitation",
    );
  }

  const titles = accounts
    ? [
        "User",
        "Role",
        "Status",
        "Last active",
        "",
      ]
    : [
        "Organisation",
        "Industry",
        "Location",
        "Submitted",
        "Status",
        "",
      ];

  const grid =
    "grid min-w-180 items-center gap-3 px-4.5 " +
    (accounts
      ? "grid-cols-[2.3fr_1fr_1fr_1.3fr_32px]"
      : "grid-cols-[1.8fr_1fr_1fr_1.1fr_.85fr_68px]");

  return (
    <>
      {accounts ? (
        <Heading
          tag="Access control"
          title="Users & accounts"
          sub="Manage user access, account status and platform roles."
        >
          <button
            className={blue}
            onClick={invite}
          >
            <Users size={17} />

            Invite administrator
          </button>
        </Heading>
      ) : (
        <Heading
          tag="Trust & safety"
          title="Organisation approvals"
          sub="Verify organisation details before granting publishing access."
        />
      )}

      <section
        className={card + " overflow-hidden"}
      >
        {/* USER STATISTICS */}

        {accounts && (
          <div className="grid grid-cols-2 gap-y-3 border-b border-gray-100 p-4.5 sm:grid-cols-4">
            {[
              [
                "Total accounts",
                users.length,
              ],
              ["Students", students],
              ["Organisations", orgs],
              [
                "Suspended",
                users.filter(
                  (user) =>
                    user.status === "Suspended",
                ).length,
              ],
            ].map(([label, number]) => (
              <div
                key={label}
                className="grid border-l border-gray-100 pl-4 first:border-0 first:pl-0"
              >
                <b className="font-heading text-lg">
                  {count(number)}
                </b>

                <span className={muted}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        )}

        <Tools
          query={get("q")}
          change={change}
          filters={filters}
          placeholder={
            accounts
              ? "Search name or email..."
              : "Search organisations..."
          }
          count={
            accounts
              ? count(rows.length) +
                " accounts"
              : pending.length +
                " awaiting review"
          }
        />

        <div className="overflow-x-auto">
          {/* TABLE HEADINGS */}

          <div
            className={
              grid +
              " h-9.5 bg-[#fafbfc] text-[9px] font-bold tracking-wider text-gray-500 uppercase"
            }
          >
            {titles.map((title) => (
              <span key={title}>
                {title}
              </span>
            ))}
          </div>

          {/* TABLE ROWS */}

          <Pages
            key={params.toString()}
            items={rows}
            render={(row) => (
              <div
                key={row.id}
                className={
                  grid +
                  " min-h-16.25 border-t border-gray-100 py-2 text-[11px] wrap-anywhere text-[#687085]"
                }
              >
                <div className="flex items-center gap-2.5">
                  <span className={avatar}>
                    {accounts
                      ? initials(row.name)
                      : row.name[0]}
                  </span>

                  <div>
                    <b className="text-[#172033]">
                      {row.name}
                    </b>

                    <p className={muted}>
                      {row.email ||
                        "Documents attached · 3 files"}
                    </p>
                  </div>
                </div>

                {accounts ? (
                  <>
                    <span>{row.role}</span>

                    <Badge text={row.status} />

                    <span>{row.last}</span>

                    <button
                      className="cursor-pointer py-3"
                      aria-label={
                        "Manage " + row.name
                      }
                      onClick={() =>
                        decide(
                          "users",
                          row,
                          row.role ===
                            "Administrator"
                            ? [
                                "Invited",
                                "Suspended",
                              ]
                            : [
                                "Active",
                                "Suspended",
                              ],
                        )
                      }
                    >
                      <Ellipsis size={17} />
                    </button>
                  </>
                ) : (
                  <>
                    <span>
                      {row.industry}
                    </span>

                    <span>{row.city}</span>

                    <span>{row.date}</span>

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
                )}
              </div>
            )}
          />
        </div>
      </section>
    </>
  );
}


// ==================================================
// PAGE 4 — CONTENT MODERATION
// ==================================================

export function Moderation() {
  const {
    active,
    high,
    reports,
    decide,
    open,
  } = useOutletContext();

  const [filter, set] =
    useState("All reports");

  const resolved =
    reports.length - active.length;

  const appeals = active.filter(
    (report) => report.appeal,
  );

  const rows =
    filter === "Resolved"
      ? reports.filter(
          (report) =>
            report.status !== "Open",
        )
      : filter === "Appeals"
        ? appeals
        : filter === "All reports"
          ? active
          : active.filter(
              (report) =>
                report.priority === filter,
            );

  function review(report, status) {
    decide(
      "reports",
      report,
      [
        "Open",
        "Upheld",
        "Dismissed",
      ],
      status,
    );
  }

  return (
    <>
      <Heading
        tag="Content safety"
        title="Content moderation"
        sub="Review reported postings, complaints and policy violations."
      />

      <Stats
        rows={[
          [
            ShieldCheck,
            "Open reports",
            active.length,
            high + " high priority",
            () => set("All reports"),
            2,
          ],
          [
            Clock,
            "Average resolution",
            "4.2h",
            "Within target",
            () =>
              open(
                "Average resolution",
                "Demo monthly average of 4 hours and 12 minutes.",
              ),
            0,
          ],
          [
            Check,
            "Resolved this month",
            63 + resolved,
            "91% upheld",
            () => set("Resolved"),
            3,
          ],
          [
            FileText,
            "Appeals",
            appeals.length,
            "Awaiting review",
            () => set("Appeals"),
            1,
          ],
        ]}
      />

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4.5">
          <div>
            <h2 className={heading}>
              Moderation queue
            </h2>

            <p className={muted}>
              {filter === "Resolved"
                ? "Decisions made during this preview."
                : "Review reports by severity and report time."}
            </p>
          </div>

          <select
            aria-label="Filter reports"
            className={outline + " h-8.5!"}
            value={filter}
            onChange={(event) =>
              set(event.target.value)
            }
          >
            {[
              "All reports",
              "High",
              "Medium",
              "Low",
              "Appeals",
              "Resolved",
            ].map((option) => (
              <option key={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <Pages
          key={filter}
          items={rows}
          size={3}
          render={(report) => (
            <article
              key={report.id}
              className="flex min-h-21 flex-wrap items-center gap-3 border-t border-gray-100 px-5 py-3 text-[11px]"
            >
              <Badge text={report.priority} />

              <div className="mr-auto">
                <h3 className="font-bold">
                  {report.title}
                </h3>

                <p>{report.subject}</p>

                <p className={muted}>
                  Reported {report.age} · Report
                  ID {report.id} · {report.status}
                </p>
              </div>

              {report.status === "Open" && (
                <button
                  className={
                    outline + " h-8.5!"
                  }
                  onClick={() =>
                    review(
                      report,
                      "Dismissed",
                    )
                  }
                >
                  Dismiss
                </button>
              )}

              <button
                className={blue + " h-8.5!"}
                onClick={() =>
                  review(
                    report,
                    report.status,
                  )
                }
              >
                Review case
              </button>
            </article>
          )}
        />
      </section>
    </>
  );
}


// ==================================================
// PLATFORM SETTINGS DATA
// ==================================================

const tabs = {
  General: [
    [
      "Organisation verification",
      "Require administrator approval before organisations can publish.",
      true,
    ],
    [
      "Email notifications",
      "Send transactional notifications for status changes.",
      true,
    ],
    [
      "Maintenance banner",
      "Display a maintenance message across the platform.",
      false,
    ],
    [
      "Expired listing cleanup",
      "Automatically archive postings after their deadline.",
      true,
    ],
  ],

  "Registration & access": [
    [
      "Student registration",
      "Allow new student accounts.",
      true,
    ],
    [
      "Organisation registration",
      "Accept organisation applications.",
      true,
    ],
  ],

  "Internship policies": [
    [
      "Require deadline",
      "Require a closing date for every posting.",
      true,
    ],
    [
      "Posting review",
      "Review new opportunities before publication.",
      false,
    ],
  ],

  Notifications: [
    [
      "Report alerts",
      "Notify administrators of high priority reports.",
      true,
    ],
    [
      "Weekly summary",
      "Send a weekly activity summary.",
      false,
    ],
  ],

  Security: [
    [
      "Two-step sign-in",
      "Require additional verification for administrators.",
      true,
    ],
    [
      "Login alerts",
      "Notify administrators of new sign-ins.",
      true,
    ],
  ],

  Integrations: [
    [
      "Eligibility agent",
      "Use the eligibility service for match results.",
      false,
    ],
  ],
};


// ==================================================
// PAGE 5 — PLATFORM SETTINGS
// ==================================================

export function AdminSettings() {
  const {
    settings,
    update,
  } = useOutletContext();

  const [tab, setTab] =
    useState("General");

  const [draft, setDraft] =
    useState(settings);

  const [message, setMessage] =
    useState("");

  function edit(key, value) {
    setDraft((old) => ({
      ...old,
      [key]: value,
    }));

    setMessage("Unsaved changes");
  }

  async function save(event) {
    event.preventDefault();

    if (
      !(
        draft["Platform name"] ??
        "InternHub"
      ).trim()
    ) {
      setMessage("Enter a platform name.");
      return;
    }

    try {
      await update(
        "settings",
        draft,
        "Platform settings saved.",
      );
      setMessage("Settings saved.");
    } catch (requestError) {
      setMessage(requestError.message);
    }
  }

  return (
    <>
      <Heading
        tag="Configuration"
        title="Platform settings"
        sub="Configure platform policies, notifications and service behaviour."
      />

      <div className="grid items-start gap-4.25 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* SETTINGS NAVIGATION */}

        <aside
          className={
            card +
            " grid p-2.5 sm:grid-cols-2 lg:grid-cols-1"
          }
        >
          {Object.keys(tabs).map((name) => {
            const Icon =
              name === "General"
                ? Settings
                : name === "Security"
                  ? ShieldCheck
                  : FileText;

            return (
              <button
                key={name}
                className="flex h-10.25 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-[11px] text-[#687085] aria-pressed:bg-[#eef1ff] aria-pressed:font-bold aria-pressed:text-[#2448d8]"
                aria-pressed={tab === name}
                onClick={() => setTab(name)}
              >
                <Icon size={16} />

                {name}
              </button>
            );
          })}
        </aside>

        {/* SETTINGS FORM */}

        <form
          onSubmit={save}
          className={card + " p-5.5"}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4.5">
            <div>
              <h2 className={heading}>
                {tab === "General"
                  ? "General settings"
                  : tab}
              </h2>

              <p className={muted}>
                {tab === "General"
                  ? "Core configuration for the InternHub platform."
                  : "Preview only. No live services are changed."}
              </p>
            </div>

            <button
              type="submit"
              className={blue}
            >
              Save changes
            </button>
          </div>

          <p
            role="status"
            className="text-xs text-[#2448d8]"
          >
            {message}
          </p>

          {tab === "General" && (
            <>
              <div className="grid gap-4 border-b border-gray-100 py-5 sm:grid-cols-2">
                {[
                  [
                    "Platform name",
                    "InternHub",
                  ],
                  [
                    "Support email",
                    "support@internhub.example",
                  ],
                  [
                    "Default timezone",
                    "Pakistan Standard Time (PKT)",
                    [
                      "Pakistan Standard Time (PKT)",
                      "UTC",
                    ],
                  ],
                  [
                    "Application withdrawal window",
                    "Until review begins",
                    [
                      "Until review begins",
                      "Until deadline",
                      "Disabled",
                    ],
                  ],
                ].map(
                  ([key, value, options]) => {
                    const Tag = options
                      ? "select"
                      : "input";

                    return (
                      <label
                        key={key}
                        className="grid min-w-0 gap-2 text-[11px] font-bold text-gray-600"
                      >
                        {key}

                        <Tag
                          required
                          type={
                            options
                              ? undefined
                              : key ===
                                  "Support email"
                                ? "email"
                                : "text"
                          }
                          value={
                            draft[key] ?? value
                          }
                          onChange={(event) =>
                            edit(
                              key,
                              event.target.value,
                            )
                          }
                          className="h-9.5 w-full min-w-0 rounded-lg border border-gray-200 bg-[#fafbfc] px-3"
                        >
                          {options?.map(
                            (option) => (
                              <option
                                key={option}
                              >
                                {option}
                              </option>
                            ),
                          )}
                        </Tag>
                      </label>
                    );
                  },
                )}
              </div>

              <h3 className="mt-4.5 text-xs font-bold">
                Platform behaviour
              </h3>
            </>
          )}

          {/* TOGGLE SWITCHES */}

          {tabs[tab].map(
            ([name, description, initial]) => {
              const on =
                draft[name] ?? initial;

              return (
                <div
                  key={name}
                  className="flex min-h-14.75 items-center justify-between gap-4 py-2 text-[11px]"
                >
                  <div>
                    <b>{name}</b>

                    <p className={muted}>
                      {description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={name}
                    onClick={() =>
                      edit(name, !on)
                    }
                    className="w-9 shrink-0 cursor-pointer rounded-full bg-gray-300 p-0.5 aria-checked:bg-[#2448d8]"
                  >
                    <span
                      className={
                        "block size-4 rounded-full bg-white transition-transform " +
                        (on
                          ? "translate-x-4"
                          : "")
                      }
                    />
                  </button>
                </div>
              );
            },
          )}
        </form>
      </div>
    </>
  );
}


// ==================================================
// HELP CENTRE AND INTERNSHIP SEARCH
// ==================================================

export function AdminExtras({
  help = false,
}) {
  const [params] = useSearchParams();

  const q = (
    params.get("q") || ""
  )
    .trim()
    .toLowerCase();

  const results = internships.filter(
    (item) =>
      (
        item.title +
        " " +
        item.company
      )
        .toLowerCase()
        .includes(q),
  );

  return (
    <>
      <Heading
        tag="Administration"
        title={
          help
            ? "Help centre"
            : "Live internships"
        }
        sub={
          help
            ? "Administrator guides"
            : "Search results from the public demo catalogue."
        }
      />

      <section
        className={
          card +
          " divide-y divide-gray-100 px-5 text-sm"
        }
      >
        {help ? (
          [
            [
              "approvals",
              "Choose Review to record an organisation decision.",
            ],
            [
              "users",
              "Use the three dots to change an account’s status.",
            ],
            [
              "moderation",
              "Open Review case to uphold or dismiss a report.",
            ],
            [
              "settings",
              "Preview policies and save them for this session.",
            ],
          ].map(([path, text]) => (
            <Link
              className={link + " flex! py-4"}
              key={path}
              to={"../" + path}
            >
              {text}
            </Link>
          ))
        ) : (
          <Pages
            key={q}
            items={results}
            render={(item) => (
              <p
                key={
                  item.title + item.company
                }
                className="py-4"
              >
                {item.title} · {item.company}
              </p>
            )}
          />
        )}
      </section>
    </>
  );
}
