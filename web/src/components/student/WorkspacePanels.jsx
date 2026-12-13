import { Check, FileText } from "lucide-react";

const panel =
  "min-w-0 rounded-[11px] border border-[#e7e9ef] bg-white shadow-[0_2px_6px_rgba(23,32,51,0.02)]";

const heading =
  "text-[15px] leading-5.25 font-bold";

const description =
  "mt-1 max-sm:text-xs text-[10px] text-[#8a90a0]";

// ========================================
// Current placement banner
// ========================================

export function PlacementBanner({ placement }) {
  const { title, company, mentor, week, weeks } = placement;

  const percent = Math.round((week / weeks) * 100);

  return (
    <section
      aria-label="Current placement"
      className="mb-4.25 flex flex-wrap items-center gap-3.75 rounded-xl bg-[linear-gradient(120deg,#172256,#263c8d)] px-6.25 py-5.25 text-white"
    >
      {/* Company logo */}
      <span
        aria-hidden="true"
        className="grid size-12.25 shrink-0 place-items-center rounded-[9px] bg-white font-extrabold text-[#2448d8]"
      >
        {company[0]}
      </span>

      {/* Internship information */}
      <div className="min-w-0 flex-1">
        <span className="max-sm:text-xs text-[9px] text-[#c8d0f2]">
          Current placement
        </span>

        <h2 className="my-0.75 text-[17px] leading-5.75 font-bold">
          {title}
        </h2>

        <p className="max-sm:text-xs text-[9px] text-[#c8d0f2]">
          {company} · Mentor: {mentor}
        </p>
      </div>

      {/* Internship progress */}
      <div className="w-full sm:ml-auto sm:w-55">
        <p className="mb-2 text-right max-sm:text-xs text-[9px] text-[#c8d0f2]">
          <strong className="text-[11px] text-white">
            {percent}%
          </strong>{" "}
          completed
        </p>

        <div
          role="progressbar"
          aria-label="Placement progress"
          aria-valuenow={percent}
          className="h-1.25 overflow-hidden rounded-full bg-white/17"
        >
          <div
            className="h-full bg-[#92a8ff]"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </section>
  );
}

// ========================================
// Task list
// ========================================

export function TaskList({ tasks, showNotes = false }) {
  return (
    <ul>
      {tasks.map((task) => {
        const done = Boolean(task.submittedOn);

        const Icon = done ? Check : FileText;

        const status = done
          ? "Submitted"
          : task.progress > 0
            ? "In progress"
            : "Not started";

        return (
          <li
            key={task.id}
            className="border-t border-[#eff0f3] py-3.75"
          >
            <div className="flex flex-wrap items-center gap-3">
              {/* Task icon */}
              <span className="grid size-8.5 shrink-0 place-items-center rounded-lg bg-[#eef1ff] text-[#2448d8]">
                <Icon
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>

              {/* Task information */}
              <div className="min-w-0 flex-1 basis-32">
                <p className="max-sm:text-xs text-[10px] font-bold">
                  {task.title}
                </p>

                <p className="mt-1 max-sm:text-xs text-[8px] text-[#949aa6]">
                  {done
                    ? `Submitted ${task.submittedOn}`
                    : `Due ${task.due}`}
                </p>
              </div>

              {/* Status and progress */}
              <div className="ml-auto flex items-center gap-5 max-sm:w-full max-sm:justify-between max-sm:pl-11.5">
                <span
                  className={`rounded-full px-2.25 py-1.25 max-sm:text-xs text-[9px] font-bold ${
                    done
                      ? "bg-[#e6f7ef] text-[#137455]"
                      : "bg-[#e9f0ff] text-[#2b5ab3]"
                  }`}
                >
                  {status}
                </span>

                <span className="w-10 text-right max-sm:text-xs text-[9px] text-[#7b8290] sm:w-8.75">
                  {task.progress}%
                </span>
              </div>
            </div>

            {/* Submission notes */}
            {showNotes && task.note && (
              <p className="mt-2 whitespace-pre-wrap wrap-anywhere text-xs text-[#596274]">
                {task.note}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// ========================================
// Assigned tasks panel
// ========================================

export function AssignedTasks({ tasks, onViewAll }) {
  return (
    <section className={`${panel} px-5`}>
      <div className="flex items-start justify-between gap-3.75 pt-4.5 pb-3.75">
        <div>
          <h2 className={heading}>
            Assigned tasks
          </h2>

          <p className={description}>
            Your current internship deliverables.
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="shrink-0 cursor-pointer py-1.25 max-sm:text-xs text-[10px] font-bold text-[#2448d8] hover:underline"
        >
          View all
        </button>
      </div>

      <TaskList tasks={tasks.slice(0, 3)} />
    </section>
  );
}

// ========================================
// Mentor feedback panel
// ========================================

export function MentorFeedback({ placement }) {
  const {
    mentor,
    mentorRole,
    feedbackDate,
    feedback,
    grade,
  } = placement;

  const initials = mentor
    .split(" ")
    .map((word) => word[0])
    .join("");

  return (
    <aside className={`${panel} px-5 pt-4.5 pb-2.5`}>
      {/* Panel heading */}
      <h2 className={heading}>
        Latest feedback
      </h2>

      <p className={description}>
        From your organisation mentor.
      </p>

      {/* Feedback message */}
      <blockquote className="mt-4.25 mb-3.75 border-l-3 border-[#2448d8] bg-[#f7f8fb] p-3.75 max-sm:text-xs text-[10px] leading-[1.55] text-[#596274]">
        “{feedback}”
      </blockquote>

      {/* Mentor information */}
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="grid size-8 place-items-center rounded-full bg-[#e1e6ff] max-sm:text-xs text-[9px] font-bold text-[#2f48ad]"
        >
          {initials}
        </span>

        <div>
          <p className="max-sm:text-xs text-[9px] font-bold">
            {mentor}
          </p>

          <p className="max-sm:text-xs text-[8px] text-[#999fa9]">
            {mentorRole} · {feedbackDate}
          </p>
        </div>
      </div>

      {/* Latest grade */}
      <div className="mt-4.25 flex items-center justify-between border-t border-[#eee] pt-3.5">
        <span className="max-sm:text-xs text-[10px] text-[#747c8b]">
          Latest grade
        </span>

        <strong className="font-heading text-xl leading-6.75 font-extrabold text-[#15805e]">
          {grade}
        </strong>
      </div>
    </aside>
  );
}