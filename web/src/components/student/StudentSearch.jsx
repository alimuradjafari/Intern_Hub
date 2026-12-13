import { useRef } from "react";
import { ChevronDown, Search } from "lucide-react";

export default function StudentSearch({
  query,
  setQuery,
  count,
  filters,
}) {
  const results = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    results.current.focus();
  }

  return (
    <>
      {/* Page heading */}
      <div className="mb-6.75">
        <p className="mb-1.75 text-[10px] font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
          Discover opportunities
        </p>

        <h1
          id="internships-heading"
          className="text-[27px] leading-9.25 font-extrabold tracking-[-0.8px]"
        >
          Find your next internship
        </h1>

        <p className="mt-1.5 text-[13px] text-[#687085]">
          Explore verified roles tailored to your skills and goals.
        </p>
      </div>

      {/* Search bar */}
      <form
        onSubmit={handleSubmit}
        className="flex min-h-15.5 flex-wrap items-center gap-2.75 rounded-[11px] border border-[#e7e9ef] bg-white py-2.25 pr-2.5 pl-4.5 focus-within:border-[#2448d8]"
      >
        <Search
          size={20}
          strokeWidth={1.8}
          className="text-[#8c93a1]"
        />

        <input
          type="search"
          aria-label="Search by role, company or skill"
          placeholder="Search by role, company or skill"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 flex-1 text-[13px] outline-none"
        />

        <button
          type="submit"
          className="h-10.25 w-full cursor-pointer rounded-lg bg-[#2448d8] text-xs font-bold text-white shadow-[0_5px_13px_rgba(36,72,216,0.16)] hover:bg-[#1d3cbe] sm:w-27.25"
        >
          Search roles
        </button>
      </form>

      {/* Filter controls */}
      <div className="my-3.75 flex flex-wrap items-center gap-2">
        {filters.map(({ label, value, setValue, options }) => (
          <label key={label} className="relative">
            <select
              aria-label={label}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="h-8.25 cursor-pointer appearance-none rounded-[7px] border border-[#dfe2e8] bg-white pr-8 pl-2.75 text-[10px] text-[#596274] field-sizing-content"
            >
              <option value="">{label}</option>

              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <ChevronDown
              size={14}
              className="pointer-events-none absolute top-1/2 right-2.75 -translate-y-1/2 text-[#596274]"
            />
          </label>
        ))}

        {/* Results count */}
        <span
          ref={results}
          tabIndex={-1}
          aria-live="polite"
          className="ml-auto text-[10px] text-[#8c93a1]"
        >
          {count} {count === 1 ? "opportunity" : "opportunities"}
        </span>
      </div>
    </>
  );
}