const steps = [
  {
    number: "01",
    title: "Create your profile",
    description: "Showcase your skills, education and interests.",
  },
  {
    number: "02",
    title: "Discover and apply",
    description: "Find verified roles and submit applications.",
  },
  {
    number: "03",
    title: "Build real experience",
    description: "Manage tasks, feedback and evaluations.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="grid gap-8 bg-[#f7f8fc] px-5 py-12 text-[#172033] lg:grid-cols-[1fr_2fr] lg:gap-17.5 lg:px-[7%] lg:py-20"
    >
      <div>
        <p className="mb-1.75 text-[10px] leading-3.75 font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
          How it works
        </p>
        <h2
          id="how-it-works-heading"
          className="font-heading text-[30px] leading-[normal] font-extrabold tracking-[-1px]"
        >
          Your internship journey, all in one place
        </h2>
      </div>

      <ol className="grid gap-4.5 md:grid-cols-3">
        {steps.map((step) => (
          <li
            key={step.number}
            className="rounded-[13px] border border-[#e7e9ef] bg-white p-5.5"
          >
            <span className="font-heading text-[11px] font-extrabold text-[#2448d8]">
              {step.number}
            </span>
            <h3 className="mt-5.5 mb-1.75 font-heading text-sm leading-[normal] font-bold">
              {step.title}
            </h3>
            <p className="text-[10px] leading-[1.55] text-[#7a8291]">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}