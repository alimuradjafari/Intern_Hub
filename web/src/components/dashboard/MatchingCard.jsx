import { FileText } from "lucide-react";

export default function MatchingCard({ onChooseCv, fileName }) {
  return (
    <section
      aria-labelledby="matching-title"
      className="flex min-h-52.5 flex-col items-start gap-5.5 rounded-[11px] border border-[#e7e9ef] bg-[linear-gradient(110deg,#fff_45%,#f0f3ff)] p-5 shadow-[0_2px_6px_rgba(23,32,51,0.02)] md:flex-row md:items-center md:px-9 md:py-8"
    >
      {/* Document icon */}
      <span className="grid size-15.5 shrink-0 place-items-center rounded-2xl bg-[#e9edff] text-[#2448d8]">
        <FileText size={27} strokeWidth={1.8} aria-hidden="true" />
      </span>

      {/* Matching information */}
      <div className="min-w-0 max-w-142.5">
        <p className="mb-1.75 text-[10px] font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
          AI-powered matching
        </p>

        <h2
          id="matching-title"
          className="mb-1.75 text-[19px] leading-6.5 font-bold"
        >
          Upload your CV to discover your best matches
        </h2>

        <p className="text-[11px] leading-[1.55] text-[#7a8291]">
          Our matching agent will review your skills and experience,
          then recommend internships that fit your profile.
        </p>

        <p
          role="status"
          className="text-xs wrap-anywhere text-[#2448d8] not-empty:mt-2"
        >
          {fileName && `Selected: ${fileName}`}
        </p>
      </div>

      {/* Choose CV button */}
      <button
        type="button"
        onClick={onChooseCv}
        className="h-10.25 w-full shrink-0 cursor-pointer rounded-lg border border-[#2448d8] bg-[#2448d8] px-4.25 text-xs font-bold text-white shadow-[0_5px_13px_rgba(36,72,216,0.16)] hover:bg-[#1d3cbe] md:ml-auto md:w-25.25"
      >
        Choose CV
      </button>
    </section>
  );
}