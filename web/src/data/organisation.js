export const colors = [
  "bg-[#edf1ff] text-[#3453d4]",
  "bg-[#f5ebfa] text-[#9750aa]",
  "bg-[#fff4dc] text-[#bd7a10]",
  "bg-[#eaf8f2] text-[#13815d]",
];

export const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export const company = {
  name: "Nexora Labs",
  industry: "Software & Technology",
  size: "51–200 employees",
  city: "Lahore, Pakistan",
  website: "www.nexoralabs.example",
  email: "careers@nexoralabs.example",
  about:
    "We build thoughtful digital products and cloud platforms for ambitious teams across the region.",
};

const jobs = [
  [
    "Frontend Developer",
    "Engineering",
    "2026-12-12",
    "React, TypeScript",
  ],
  [
    "Cloud Engineering",
    "Infrastructure",
    "2026-12-18",
    "AWS, Docker",
  ],
  [
    "Product Design",
    "Design",
    "",
    "Figma",
    "Draft",
  ],
  [
    "QA Automation",
    "Engineering",
    "2026-11-24",
    "Playwright",
    "Closed",
  ],
  [
    "Backend Developer",
    "Engineering",
    "2027-01-12",
    "Node.js",
  ],
  [
    "Data Analyst",
    "Analytics",
    "2027-01-19",
    "SQL",
  ],
  [
    "Mobile Developer",
    "Engineering",
    "2027-02-02",
    "Flutter",
  ],
  [
    "DevOps",
    "Infrastructure",
    "2027-02-10",
    "Linux",
  ],
].map(
  (
    [
      title,
      department,
      deadline,
      skills,
      status = "Published",
    ],
    id,
  ) => ({
    id,
    title: title + " Intern",
    department,
    deadline,
    skills,
    status,
    duration: "12–16 weeks",
    mode: "Hybrid",
    location: "Lahore",
    description:
      "Join the " +
      department +
      " team and work on a mentored project using " +
      skills +
      ".",
  }),
);

const examples = [
  [
    "Ayesha Malik",
    0,
    "Shortlisted",
    94,
    "Computer Science",
    7,
  ],
  [
    "Hamza Usman",
    1,
    "Interview",
    91,
    "Software Engineering",
    6,
  ],
  [
    "Sara Zain",
    0,
    "In review",
    88,
    "Information Technology",
    5,
  ],
  [
    "Omar Bilal",
    3,
    "Submitted",
    84,
    "Computer Science",
    8,
  ],
];

// Additional demo applicants for pagination and filtering.

const people = Array.from({ length: 142 }, (_, id) => {
  const stage =
    id < 26
      ? "Submitted"
      : id < 43
        ? "Shortlisted"
        : id < 51
          ? "Interview"
          : id < 59
            ? "Selected"
            : "Rejected";

  const row = examples[id] ?? [
    "Demo candidate " + (id + 1),
    id < 50 ? 0 : id < 80 ? 1 : 3,
    stage,
    70 + (id % 26),
    "Computer Science",
    5 + (id % 4),
  ];

  const [name, job, status, match, degree, semester] = row;

  return {
    id,
    name,
    job,
    status,
    match,
    study: "BS " + degree + " · Semester " + semester,
  };
});

const interns = [
  ["Ahmed Khan", "Frontend Developer", "Sarah Ahmed", 72],
  ["Sara Malik", "Product Design", "Noor Fatima", 58],
  ["Hamza Usman", "Cloud Engineering", "Bilal Ahmed", 41],
  ["Ali Asad", "QA Automation", "Maha Khan", 89],
  ["Hina Ali", "Product Design", "Noor Fatima", 82],
  ["Zain Shah", "Frontend Developer", "Sarah Ahmed", 88],
  ["Amna Noor", "QA Automation", "Maha Khan", 86],
  ["Haris Khan", "Cloud Engineering", "Bilal Ahmed", 92],
].map(([name, role, mentor, progress], id) => ({
  id,
  name,
  role,
  mentor,
  progress,
}));

const tasks = Array.from({ length: 26 }, (_, id) => ({
  id,
  owner: id % 8,

  title:
    id === 0
      ? "Dashboard components"
      : "Project milestone " + (id + 1),

  due: id < 11 ? "2026-12-18" : "2027-01-12",

  status: id < 5 ? "Submitted" : "Open",

  note:
    id < 5
      ? "Completed the milestone and added tests for mentor review."
      : "",
}));

export const initial = {
  company,
  jobs,
  people,
  interns,
  tasks,

  team: interns.slice(0, 4).map((intern) => ({
    name: intern.mentor,
    role: "Mentor",
  })),

  activity: [
    [
      "Ayesha Malik applied",
      "Frontend Developer Intern · 18 min ago",
    ],
    [
      "Task submission received",
      "Ahmed Khan · Dashboard components · 2h ago",
    ],
    [
      "Cloud Engineering closes soon",
      "3 days remaining · 31 applicants",
    ],
  ],
};