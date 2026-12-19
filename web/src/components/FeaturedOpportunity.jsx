export default function FeaturedOpportunity({ role, count = 0 }) {
  return (
    <div className="relative isolate mx-auto grid min-h-105 w-full max-w-90 place-items-center py-20 text-[#172033]">
      {/* Soft blue glow behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,#b9c7ff_0%,#e2e8ff_45%,transparent_70%)]"
      />

      {/* Only the main card tilts */}
      <article className="grid w-[90%] -rotate-2 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2 rounded-[18px] border border-[#e4e7ed] bg-white p-3 shadow-[0_30px_70px_rgba(38,55,107,0.145)] min-[400px]:gap-3.75 min-[400px]:p-6.25">
        <span
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-[9px] bg-[#2448d8] font-heading font-extrabold text-white min-[400px]:size-12.75"
        >
          {role?.company?.[0] ?? "IH"}
        </span>

        <div>
          <span className="text-[8px] font-extrabold tracking-[0.8px] text-[#2448d8] uppercase">
            Featured opportunity
          </span>

          <h2 className="mt-1.75 mb-1 font-heading text-[17px] leading-[1.35] font-bold">
            {role?.title ?? "New opportunities coming soon"}
          </h2>

          <p className="mb-3.25 text-[10px] leading-3.75 text-[#7b8392]">
            {role
              ? `${role.company} · ${role.location} · ${role.workType}`
              : "Approved organisations publish opportunities here"}
          </p>

          <ul className="flex flex-wrap gap-1.25">
            {(role?.skills ?? []).slice(0, 3).map((skill) => (
              <li
                key={skill}
                className="rounded-[5px] bg-[#f1f3f7] px-1.75 py-1 text-[8px] leading-3 text-[#667083]"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>

        {role && (
          <span className="rounded-full bg-[#e7f7ef] px-2.25 py-1.5 text-[9px] font-bold whitespace-nowrap text-[#16805e]">
            Open
          </span>
        )}
      </article>

      {/* Upper-right statistic */}
      <div className="absolute top-8.75 right-0 grid rounded-xl border border-[#e4e7ed] bg-white px-5 py-3.75 shadow-[0_18px_45px_rgba(38,55,107,0.125)]">
        <strong className="font-heading text-[22px] leading-7.5 font-extrabold text-[#2448d8]">
          {count}
        </strong>
        <span className="text-[9px] text-[#858d9c]">live internships</span>
      </div>

      {/* Lower-left notification */}
      <div className="absolute bottom-10 left-0 flex items-center gap-2.5 rounded-xl border border-[#e4e7ed] bg-white px-3.75 py-3 shadow-[0_18px_45px_rgba(38,55,107,0.125)]">
        <span className="grid size-8.25 place-items-center rounded-full bg-[#e8f7ef] text-[#16805e]">
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </span>

        <div className="grid gap-0.75">
          <strong className="text-[10px]">Application shortlisted</strong>
          <span className="text-[8px] text-[#9299a5]">Just now</span>
        </div>
      </div>
    </div>
  );
}
