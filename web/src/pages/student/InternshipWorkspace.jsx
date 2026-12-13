import { useRef, useState } from "react";
import { Plus } from "lucide-react";

import {
  placement,
  initialTasks,
} from "../../data/placement";

import {
  AssignedTasks,
  MentorFeedback,
  PlacementBanner,
  TaskList,
} from "../../components/student/WorkspacePanels";

// ========================================
// Shared styles
// ========================================

const dialogClass =
  "fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-6 text-[#172033] shadow-xl backdrop:bg-black/35";

const primary =
  "inline-flex h-10.25 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#2448d8] bg-[#2448d8] px-4.25 text-xs font-bold text-white shadow-[0_5px_13px_rgba(36,72,216,0.16)] hover:bg-[#1d3cbe] disabled:cursor-not-allowed disabled:opacity-50";

const secondary =
  "h-10 cursor-pointer rounded-lg border border-[#dfe2e9] px-4 text-xs font-bold hover:bg-[#f7f8fb]";

// ========================================
// Main workspace page
// ========================================

export default function InternshipWorkspace() {
  const [tasks, setTasks] = useState(initialTasks);

  const [message, setMessage] = useState("");

  const submission = useRef(null);

  const allTasks = useRef(null);

  const openTasks = tasks.filter(
    (task) => !task.submittedOn
  );

  const { title, company, week, weeks } = placement;

  // ======================================
  // Handle task submission
  // ======================================

  function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    const data = new FormData(form);

    const selected = openTasks.find(
      (task) => task.id === data.get("task")
    );

    const note = data.get("note").trim();

    if (!selected) return;

    if (!note) {
      form.elements.note.setCustomValidity(
        "Enter a short description of your work."
      );

      form.elements.note.reportValidity();

      return;
    }

    const submittedOn = new Date().toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "2-digit",
      }
    );

    setTasks((current) =>
      current.map((task) =>
        task.id === selected.id
          ? {
              ...task,
              progress: 100,
              submittedOn,
              note,
            }
          : task
      )
    );

    setMessage(
      `Practice submission saved for “${selected.title}”. Open View all to read your note.`
    );

    submission.current.close();
  }

  // ======================================
  // Page layout
  // ======================================

  return (
    <>
      {/* Page heading */}
      <div className="mb-6.75 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-1.75 text-[10px] font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
            Active placement
          </p>

          <h1 className="text-[27px] leading-9.25 font-extrabold tracking-[-0.8px]">
            Internship workspace
          </h1>

          <p className="mt-1.5 text-[13px] text-[#687085]">
            {title} at {company} · Week {week} of {weeks}
          </p>
        </div>

        {/* New submission button */}
        <button
          type="button"
          className={`${primary} min-w-39`}
          disabled={openTasks.length === 0}
          onClick={() => submission.current.showModal()}
        >
          <Plus
            size={17}
            strokeWidth={1.8}
            aria-hidden="true"
          />

          New submission
        </button>
      </div>

      {/* Current placement banner */}
      <PlacementBanner placement={placement} />

      {/* Tasks and mentor feedback */}
      <div className="grid gap-4.25 xl:grid-cols-[2.055fr_1fr]">
        <AssignedTasks
          tasks={tasks}
          onViewAll={() => allTasks.current.showModal()}
        />

        <MentorFeedback placement={placement} />
      </div>

      {/* Success message */}
      <p
        role="status"
        className="text-xs text-[#137455] not-empty:mt-4"
      >
        {message}
      </p>

      {/* ================================= */}
      {/* View all tasks dialog */}
      {/* ================================= */}

      <dialog
        ref={allTasks}
        aria-labelledby="all-title"
        className={dialogClass}
      >
        <h2
          id="all-title"
          className="mb-4 text-xl font-bold"
        >
          All assigned tasks
        </h2>

        <TaskList tasks={tasks} showNotes />

        <form method="dialog" className="mt-3 text-right">
          <button className={secondary}>
            Close
          </button>
        </form>
      </dialog>

      {/* ================================= */}
      {/* New submission dialog */}
      {/* ================================= */}

      <dialog
        ref={submission}
        aria-labelledby="submission-title"
        className={dialogClass}
        onClose={(event) => {
          const form =
            event.currentTarget.querySelector("form");

          form.reset();

          form.elements.note.setCustomValidity("");
        }}
      >
        <h2
          id="submission-title"
          className="text-xl font-bold"
        >
          New submission
        </h2>

        <p className="mt-2 text-sm text-[#687085]">
          Practice only. Your note stays on this page until
          you leave or refresh. Your mentor won’t receive it.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-5 grid min-w-0 grid-cols-1 gap-4 text-sm"
        >
          {/* Select task */}
          <label className="grid min-w-0 grid-cols-1 gap-2">
            Task

            <select
              name="task"
              required
              defaultValue=""
              className="w-full min-w-0 rounded-lg border border-[#dfe2e9] p-2"
            >
              <option value="" disabled>
                Choose a task
              </option>

              {openTasks.map((task) => (
                <option
                  key={task.id}
                  value={task.id}
                >
                  {task.title}
                </option>
              ))}
            </select>
          </label>

          {/* Work description */}
          <label className="grid min-w-0 grid-cols-1 gap-2">
            Work summary

            <textarea
              name="note"
              required
              maxLength={1500}
              rows={4}
              onInput={(event) =>
                event.currentTarget.setCustomValidity("")
              }
              className="w-full rounded-lg border border-[#dfe2e9] p-3"
            />
          </label>

          {/* Form buttons */}
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              className={secondary}
              onClick={() => submission.current.close()}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={primary}
            >
              Save practice submission
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}