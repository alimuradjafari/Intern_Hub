
import { Link } from "react-router";

export default function ForOrganisations() {
  return (
    <section
      id="organisations"
      aria-labelledby="organisations-heading"
      className="mx-auto my-12 flex max-w-296 flex-col items-start gap-6 rounded-[18px] bg-[linear-gradient(120deg,#172256,#2948bd)] px-6 py-8 text-white shadow-[0_20px_50px_rgba(23,34,86,0.145)] md:my-20 md:flex-row md:items-center md:justify-between md:gap-10 md:px-12.5 md:py-11.25"
    >
      <div className="max-w-165">
        <p className="mb-1.75 text-[10px] leading-3.75 font-extrabold tracking-[1.2px] text-[#aebeff] uppercase">
          For organisations
        </p>

        <h2
          id="organisations-heading"
          className="font-heading text-[30px] leading-[normal] font-extrabold tracking-[-1px]"
        >
          Build your next generation of talent.
        </h2>

        <p className="mt-2.5 text-xs leading-[1.6] text-[#c9d0e8]">
          Publish internships, evaluate applicants and guide interns from one
          simple workspace. All organisations are verified before publishing.
        </p>
      </div>

      <Link
        to="/register?role=organisation"
        className="inline-flex h-11.5 shrink-0 items-center gap-2.25 rounded-[9px] bg-white px-5 text-[11px] font-extrabold text-[#203a9e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Register your organisation
        <svg
          aria-hidden="true"
          className="size-4.25"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14m-5-5 5 5-5 5" />
        </svg>
      </Link>
    </section>
  );
}