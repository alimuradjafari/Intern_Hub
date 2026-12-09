import { useRef } from "react";

export default function InternshipCard({ role, isSaved, onToggleSave }) {
  const detailsRef = useRef(null);
  const locationLabel =
    role.location === role.workType
      ? role.location
      : `${role.location} · ${role.workType}`;

  return (
    <article
      className="rounded-[10px] border border-[#e8e9ed] bg-white p-5.25
             transition-[border-color,box-shadow,translate] duration-200 ease-[ease]
             hover:border-[#ccd3e9] hover:shadow-[0_14px_35px_rgba(29,46,97,0.063)]
             motion-safe:hover:-translate-y-0.75"
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          style={{ backgroundColor: role.logoColor }}
          className="grid size-9.5 place-items-center rounded-[9px] font-extrabold text-white"
        >
          {role.company[0]}
        </span>

        <span className="rounded-full bg-[#e9f7f1] px-1.75 py-1 text-[8px] font-bold text-[#188263]">
          {role.match}% match
        </span>
        <button
          type="button"
          onClick={onToggleSave}
          aria-label={`Save ${role.title} at ${role.company}`}
          aria-pressed={isSaved}
          className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-[#8e94a0] hover:bg-[#f1f3f7] focus-visible:outline-2 focus-visible:outline-[#2448d8] aria-pressed:text-[#2448d8]"
        >
          <svg
            aria-hidden="true"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill={isSaved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 3h12v18l-6-4-6 4z" />
          </svg>
        </button>
      </div>

      <h3 className="mt-3.25 mb-1 font-heading text-sm font-bold text-[#172033]">
        {role.title}
      </h3>

      <p className="text-[10px] text-[#777f8e]">{role.company}</p>

      <p className="my-2 text-[9px] text-[#8e94a0]">
        {locationLabel} · {role.weeks} weeks
      </p>

      <ul className="flex flex-wrap gap-1.25">
        {role.skills.map((skill) => (
          <li
            key={skill}
            className="rounded-[5px] bg-[#f1f3f7] px-1.75 py-1 text-[8px] text-[#667083]"
          >
            {skill}
          </li>
        ))}
      </ul>
      <footer className="mt-3 flex items-center gap-1.25 border-t border-[#e8e9ed] pt-2.75 text-[8px] text-[#8e94a1]">
        <svg
          aria-hidden="true"
          className="size-3.75"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>

        <span>Closes {role.closingDate}</span>

        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`View role: ${role.title} at ${role.company}`}
          onClick={() => detailsRef.current.showModal()}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-sm text-[9px] font-bold text-[#2448d8] hover:underline"
        >
          View role{" "}
          <span aria-hidden="true" className="text-sm">
            →
          </span>
        </button>
      </footer>

      <dialog
        ref={detailsRef}
        aria-label={`${role.title} at ${role.company}`}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#e8e9ed] bg-white p-6 text-[#172033] shadow-xl backdrop:bg-black/35"
      >
        <h2 className="font-heading text-xl font-bold">{role.title}</h2>
        <p className="mt-1 text-sm text-[#687085]">{role.company}</p>

        <dl className="my-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
          <dt className="text-[#687085]">Location</dt>
          <dd>{locationLabel}</dd>
          <dt className="text-[#687085]">Duration</dt>
          <dd>{role.weeks} weeks</dd>
          <dt className="text-[#687085]">Skills</dt>
          <dd>{role.skills.join(", ")}</dd>
          <dt className="text-[#687085]">Closes</dt>
          <dd>{role.closingDate}</dd>
        </dl>

        <form method="dialog">
          <button className="cursor-pointer rounded-lg bg-[#2448d8] px-4 py-2 text-sm font-bold text-white">
            Close
          </button>
        </form>
      </dialog>
    </article>
  );
}
