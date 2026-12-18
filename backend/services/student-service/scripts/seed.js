import {
  connectDB,
  client,
  roles,
} from "../src/db.js";

import { roleSchema } from "../src/validation.js";

const internships = [
  {
    id: "sample-1",

    title: "Frontend Developer Intern",

    company: "Nexora Labs",

    location: "Lahore",

    workType: "Hybrid",

    skills: ["React", "TypeScript", "Figma"],

    weeks: 12,

    logoColor: "#2448d8",

    description:
      "Build responsive React components and collaborate with our design team.",
  },

  {
    id: "sample-2",

    title: "Cloud Engineering Intern",

    company: "Orbit Systems",

    location: "Islamabad",

    workType: "On-site",

    skills: ["AWS", "Docker", "Node.js"],

    weeks: 10,

    logoColor: "#7956ce",

    description:
      "Work with cloud infrastructure and deployment pipelines.",
  },

  {
    id: "sample-3",

    title: "Product Design Intern",

    company: "PixelForge",

    location: "Remote",

    workType: "Remote",

    skills: ["Figma", "UX research"],

    weeks: 8,

    logoColor: "#e47738",

    description:
      "Create user interfaces and conduct user research.",
  },

  {
    id: "sample-4",

    title: "Data Analyst Intern",

    company: "Vertex AI",

    location: "Karachi",

    workType: "Hybrid",

    skills: ["Python", "SQL", "Power BI"],

    weeks: 12,

    logoColor: "#16836b",

    description:
      "Analyse datasets and create business intelligence reports.",
  },

  {
    id: "sample-5",

    title: "UI/UX Design Intern",

    company: "Arc Studio",

    location: "Remote",

    workType: "Remote",

    skills: ["Figma", "Prototyping", "UX"],

    weeks: 8,

    logoColor: "#c34c91",

    description:
      "Design wireframes and interactive prototypes.",
  },

  {
    id: "sample-6",

    title: "Software Engineering Intern",

    company: "Kinetiq",

    location: "Lahore",

    workType: "On-site",

    skills: ["JavaScript", "Node.js", "Git"],

    weeks: 16,

    logoColor: "#34435c",

    description:
      "Develop backend services and REST APIs.",
  },
];

try {
  await connectDB();

  for (const [index, internship] of internships.entries()) {
    const record = roleSchema.parse({
      ...internship,

      deadline: new Date(
        Date.now() +
          (14 + index * 3) * 86400000,
      ).toISOString(),
    });

    const { id, deadline, ...data } = record;

    await roles.updateOne(
      {
        _id: id,
      },
      {
        $setOnInsert: {
          ...data,

          deadline: new Date(deadline),

          sample: true,
        },
      },
      {
        upsert: true,
      },
    );
  }

  console.log("Six sample internships processed.");
} finally {
  await client.close();
}