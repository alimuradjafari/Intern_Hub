import { useRef } from "react";
import { ArrowRight, Bookmark, Clock } from "lucide-react";
import { useNavigate } from "react-router";

export default function InternshipCard({
  role,
  isSaved,
  onToggleSave,
  portal = false,
}) {
  const detailsRef = useRef(null);
  const navigate = useNavigate();

  const locationLabel =
    role.location === role.workType
      ? role.location
      : `${role.location} · ${role.workType}`;

  return (
    <article
      className={`rounded-[10px] border border-[#e8e9ed] bg-white
        ${portal ? "p-5" : "p-5.25"}
        transition-[border-color,box-shadow,translate] duration-200
        hover:border-[#ccd3e9]
        hover:shadow-[0_14px_35px_rgba(29,46,97,0.063)]
        motion-safe:hover:-translate-y-0.75`}
    >
      {/* Company logo and match percentage */}
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          style={{ backgroundColor: role.logoColor }}
          className="grid size-9.5 place-items-center rounded-[9px] font-extrabold text-white"
        >
          {role.company[0]}
        </span>

        {portal && (
          <span className="rounded-full bg-[#e9f7f1] px-1.75 py-1 text-[8px] font-bold text-[#188263]">
            {role.match}% match
          </span>
        )}

        {/* Bookmark */}
        <button
          type="button"
          onClick={onToggleSave}
          aria-label={`Save ${role.title} at ${role.company}`}
          aria-pressed={isSaved}
          className={`ml-auto grid shrink-0 cursor-pointer place-items-center rounded-md hover:bg-[#f1f3f7] aria-pressed:text-[#2448d8] ${
            portal
              ? "size-6.25 text-[#9aa0ad]"
              : "size-8 text-[#8e94a0]"
          }`}
        >
          <Bookmark
            size={19}
            strokeWidth={1.8}
            fill={isSaved ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Internship title */}
      <h3
        className={`mt-3.25 mb-1 font-heading text-sm font-bold text-[#172033] ${
          portal ? "leading-4.75" : ""
        }`}
      >
        {role.title}
      </h3>

      <p className="text-[10px] text-[#777f8e]">
        {role.company}
      </p>

      {/* Location and duration */}
      <p
        className={`text-[9px] text-[#8e94a0] ${
          portal ? "flex items-center gap-1.5" : "my-2"
        }`}
      >
        {locationLabel}

        {portal ? (
          <span
            aria-hidden="true"
            className="size-0.75 rounded-full bg-[#c5cad3]"
          />
        ) : (
          " · "
        )}

        {role.weeks ? `${role.weeks} weeks` : "Duration not specified"}
      </p>

      {/* Skills */}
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

      {/* Card footer */}
      <footer
        className={`mt-3 flex items-center gap-1.25 border-t pt-2.75 text-[8px] text-[#8e94a1] ${
          portal ? "border-[#eeeef1]" : "border-[#e8e9ed]"
        }`}
      >
        <Clock size={15} strokeWidth={1.8} />

        <span>
          {role.closingDate
            ? `Closes ${new Date(role.closingDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
            : "Deadline not specified"}
        </span>

        <button
          type="button"
          aria-haspopup={portal ? "dialog" : undefined}
          aria-label={portal
            ? `View role: ${role.title} at ${role.company}`
            : `Sign in to apply for ${role.title} at ${role.company}`}
          onClick={() => portal
            ? detailsRef.current.showModal()
            : navigate("/login?role=student")}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 text-[9px] font-bold text-[#2448d8] hover:underline"
        >
          {portal ? "View role" : "Sign in to apply"}

          {portal ? (
            <ArrowRight size={15} strokeWidth={1.8} />
          ) : (
            <span className="text-sm">→</span>
          )}
        </button>
      </footer>

      {/* Role details dialog */}
      <dialog
        ref={detailsRef}
        aria-label={`${role.title} at ${role.company}`}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#e8e9ed] bg-white p-6 text-[#172033] shadow-xl backdrop:bg-black/35"
      >
        <h2 className="font-heading text-xl font-bold">
          {role.title}
        </h2>

        <p className="mt-1 text-sm text-[#687085]">
          {role.company}
        </p>

        <dl className="my-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
          <dt className="text-[#687085]">Location</dt>
          <dd>{locationLabel}</dd>

          <dt className="text-[#687085]">Duration</dt>
          <dd>{role.weeks ? `${role.weeks} weeks` : "Not specified"}</dd>

          <dt className="text-[#687085]">Skills</dt>
          <dd>{role.skills.join(", ")}</dd>

          <dt className="text-[#687085]">Closes</dt>
          <dd>{role.closingDate}</dd>
        </dl>

        {portal && (
          <p className="mb-4 text-xs font-bold text-[#188263]">
            {role.match}% match
          </p>
        )}

        <form method="dialog" className="flex flex-wrap items-center gap-3">
          {portal && (
            <button
              type="button"
              onClick={onToggleSave}
              className="cursor-pointer rounded-lg border border-[#dfe2e8] px-4 py-2 text-sm font-bold text-[#2448d8]"
            >
              {isSaved ? "Remove from saved" : "Save role"}
            </button>
          )}

          <button className="cursor-pointer rounded-lg bg-[#2448d8] px-4 py-2 text-sm font-bold text-white">
            Close
          </button>
        </form>
      </dialog>
    </article>
  );
}
