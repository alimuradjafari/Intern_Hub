import FeaturedOpportunity from "./FeaturedOpportunity";
import { Link } from "react-router";

const heroHighlights = [
  {
    label: "Verified organisations",
    icon: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  {
    label: "Free for students",
    icon: <path d="m5 12 4 4L19 6" />,
  },
  {
    label: "300+ opportunities",
    icon: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" />
      </>
    ),
  },
];

export default function Hero({ internships = [] }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="grid items-center gap-8 bg-[linear-gradient(120deg,#f8f9ff_0%,#fff_54%,#eef2ff_100%)] px-5 py-12 lg:min-h-147.5 lg:grid-cols-2 lg:gap-17.5 lg:px-[7%] lg:py-17.5"
    >
      <div className="max-w-147.5">
        <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.8px] text-[#43506a] uppercase">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-[#20a477]"
          />
          Verified internships from trusted organisations
        </p>

        <h1
          id="hero-title"
          className="my-5 font-heading text-[40px] leading-[1.06] font-extrabold tracking-[-1.5px] text-[#172033] lg:text-[66px] lg:tracking-[-2.8px]"
        >
          Start your career with the{" "}
          <span className="text-[#2448d8]">right opportunity.</span>
        </h1>

        <p className="max-w-130 text-base leading-[1.7] text-[#687085]">
          Discover meaningful internships, apply with confidence and manage your
          entire journey in one place.
        </p>
        <div className="mt-7.5 flex flex-wrap gap-2.75">
          <Link
            to="/register?role=student"
            className="inline-flex h-12.25 items-center justify-center gap-2.25 rounded-[9px] border border-[#2448d8] bg-[#2448d8] px-5.25 text-[13px] font-bold text-white shadow-[0_5px_13px_rgba(36,72,216,0.16)]"
          >
            <svg
              aria-hidden="true"
              className="size-4.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
            I'm a student
          </Link>

          <Link
            to="/register?role=organisation"
            className="inline-flex h-12.25 items-center justify-center gap-2.25 rounded-[9px] border border-[#d9dde7] bg-white px-5.25 text-[13px] font-bold text-[#273146]"
          >
            <svg
              aria-hidden="true"
              className="size-4.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 21V5l8-3 8 3v16M2 21h20" />
              <path d="M8 8h2M14 8h2M8 12h2M14 12h2M10 21v-5h4v5" />
            </svg>
            I represent an organisation
          </Link>
        </div>
        <ul className="mt-5.5 flex flex-wrap gap-x-5.25 gap-y-2 text-[10px] leading-3.75 text-[#6e7686]">
          {heroHighlights.map(({ label, icon }) => (
            <li key={label} className="flex items-center gap-1.5">
              <svg
                aria-hidden="true"
                className="size-3.75 shrink-0 text-[#16805e]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {icon}
              </svg>
              {label === "300+ opportunities"
                ? `${internships.length} live opportunities`
                : label}
            </li>
          ))}
        </ul>
      </div>
      <FeaturedOpportunity role={internships[0]} count={internships.length} />
    </section>
  );
}
