import { useRef } from "react";
import { ChevronRight } from "lucide-react";
import { applicationStages } from "../../data/applications";

function buildSummary(stages) {
  const rows = stages.flatMap(({ name, items }) =>
    items.map(({ title, company, days }) => [
      title,
      company,
      name,
      days,
    ])
  );

  const csv = [
    ["Role", "Company", "Status", "Days since update"],
    ...rows,
  ]
    .map((row) =>
      row
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(",")
    )
    .join("\r\n");

  return "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
}

const summaryUrl = buildSummary(applicationStages);

function ApplicationCard({ item, status }) {
  const dialog = useRef(null);

  const { title, company, days } = item;

  return (
    <article className="relative rounded-[9px] border border-[#e2e4e9] bg-white p-3.25">

      {/* Company initial */}
      <span className="grid size-7.25 place-items-center rounded-[7px] bg-[#edf0ff] text-[11px] font-extrabold text-[#3c51b3]">
        {company[0]}
      </span>

      {/* Application information */}
      <h3 className="mt-2.75 mb-0.75 text-[11px] leading-3.75 font-bold">
        {title}
      </h3>

      <p className="mb-2.5 text-[9px] text-[#687183]">
        {company}
      </p>

      <small className="text-[8px] text-[#a0a5af]">
        Updated {days}d ago
      </small>

      {/* Details button */}
      <button
        type="button"
        aria-label={`View ${title} at ${company}`}
        aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}
        className="absolute top-1.5 right-0.5 grid size-9 cursor-pointer place-items-center rounded-lg text-[#aaa] hover:text-[#2448d8]"
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>

      {/* Application details */}
      <dialog
        ref={dialog}
        aria-label={`${title} at ${company}`}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl p-6 text-[#172033] backdrop:bg-black/35"
      >
        <p className="text-xs font-bold text-[#2448d8]">
          {status}
        </p>

        <h2 className="mt-2 text-xl font-extrabold">
          {title}
        </h2>

        <p className="mt-1 text-sm text-[#687085]">
          {company} · Updated {days}d ago
        </p>

        <form method="dialog" className="mt-5">
          <button className="cursor-pointer rounded-lg bg-[#2448d8] px-4 py-2 text-sm font-bold text-white">
            Close
          </button>
        </form>
      </dialog>
    </article>
  );
}

export default function MyApplications() {
  return (
    <>
      {/* Page heading */}
      <div className="mb-6.75 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-1.75 text-[10px] font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
            Application tracker
          </p>

          <h1 className="text-[27px] leading-9.25 font-extrabold tracking-[-0.8px]">
            My applications
          </h1>

          <p className="mt-1.5 text-[13px] text-[#687085]">
            Track every opportunity from submission to selection.
          </p>
        </div>

        {/* Download summary */}
        <a
          href={summaryUrl}
          download="internhub-applications.csv"
          className="inline-flex h-10.25 items-center rounded-lg border border-[#dfe2e9] bg-white px-4.25 text-xs font-bold text-[#485165] hover:border-[#2448d8]"
        >
          Download summary
        </a>
      </div>

      {/* Application board */}
      <div className="grid gap-3.25 sm:grid-cols-2 xl:grid-cols-4">
        {applicationStages.map(({ name, color, total, items }) => (
          <section
            key={name}
            aria-label={name}
            className="rounded-[10px] bg-[#eef0f4] p-3 xl:min-h-107.5"
          >
            {/* Column heading */}
            <div className="mx-0.75 mt-px mb-3 flex items-center gap-2">
              <span
                className="size-1.75 rounded-full"
                style={{ backgroundColor: color }}
              />

              <h2 className="font-sans text-[11px] font-bold">
                {name}
              </h2>

              <span
                title={`Showing ${items.length} of ${total ?? items.length}`}
                className="ml-auto rounded-full bg-white px-1.75 py-0.75 text-[9px] font-bold"
              >
                {total ?? items.length}
              </span>
            </div>

            {/* Application cards */}
            <div className="grid gap-2.25">
              {items.map((item) => (
                <ApplicationCard
                  key={item.company + item.title}
                  item={item}
                  status={name}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}