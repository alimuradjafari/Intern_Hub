export const initialProfile = {
  firstName: "Ahmed",
  lastName: "Khan",
  email: "ahmed.khan@university.edu",
  phone: "+92 300 1234567",

  summary:
    "Computer Science student passionate about frontend engineering, cloud platforms and accessible product experiences.",

  photo: "",

  skills: [
    "React",
    "TypeScript",
    "JavaScript",
    "Node.js",
    "Figma",
    "Git",
    "Tailwind CSS",
    "MongoDB",
  ],

  education: [
    {
      title: "BS Computer Science",
      detail: "National University · Semester 6 · 2023–2027",
    },
  ],

  experience: [
    {
      title: "Frontend Volunteer",
      detail: "University Developer Society · 2025–Present",
    },
  ],

  documents: [
    {
      title: "Ahmed_Khan_CV.pdf",
      detail: "PDF · 1.8 MB · Updated Nov 20",
    },
  ],
};

export function documentRecord(file) {
  const type = file.name.split(".").pop().toUpperCase();

  const size = Math.ceil(file.size / 1024);

  return {
    title: file.name,
    detail: `${type} · ${size} KB · Selected locally`,
    file,
  };
}