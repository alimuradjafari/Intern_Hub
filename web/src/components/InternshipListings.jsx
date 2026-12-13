import { useState } from "react";
import { internships } from "../data/internships";
import InternshipCard from "./InternshipCard";
import { useSearchParams } from "react-router";
import StudentSearch from "./student/StudentSearch";

export default function InternshipListings({ portal = false }) {
  const [params, setParams] = useSearchParams();

  const [localQuery, setLocalQuery] = useState("");

  const query = portal ? (params.get("q") ?? "") : localQuery;

  function setQuery(value) {
    if (portal) {
      setParams(value ? { q: value } : {}, { replace: true });
    } else {
      setLocalQuery(value);
    }
  }
  const [location, setLocation] = useState("");
  const [workType, setWorkType] = useState("");
  const [duration, setDuration] = useState("");
  const [skill, setSkill] = useState("");

  const filters = [
    {
      label: "Location",
      value: location,
      setValue: setLocation,
      options: [...new Set(internships.map((role) => role.location))],
    },
    {
      label: "Work type",
      value: workType,
      setValue: setWorkType,
      options: [...new Set(internships.map((role) => role.workType))],
    },
    {
      label: "Duration",
      value: duration,
      setValue: setDuration,
      options: [...new Set(internships.map((role) => role.weeks))]
        .sort((a, b) => a - b)
        .map((weeks) => `${weeks} weeks`),
    },
    {
      label: "Skills",
      value: skill,
      setValue: setSkill,
      options: [...new Set(internships.flatMap((role) => role.skills))].sort(),
    },
  ];

  const [savedRoleKeys, setSavedRoleKeys] = useState([]);

  function toggleSavedRole(roleKey) {
    setSavedRoleKeys((previous) => {
      if (previous.includes(roleKey)) {
        return previous.filter((key) => key !== roleKey);
      }

      return [...previous, roleKey];
    });
  }

  const searchTerm = query.trim().toLowerCase();

  const filteredInternships = internships.filter((role) => {
    const searchableText = [role.title, role.company, ...role.skills]
      .join(" ")
      .toLowerCase();

    return (
      searchableText.includes(searchTerm) &&
      (!location || role.location === location) &&
      (!workType || role.workType === workType) &&
      (!duration || `${role.weeks} weeks` === duration) &&
      (!skill || role.skills.includes(skill))
    );
  });

  const count = filteredInternships.length;
  const selectClass =
    "h-11.5 rounded-lg border border-[#dfe2e8] bg-white px-3 text-[11px]";
  return (
    <section
      id="internships"
      aria-labelledby="internships-heading"
      className={
        portal ? "w-full" : "mx-auto max-w-310 px-4 py-12 md:px-7 lg:py-21.25"
      }
    >
      {portal ? (
        <StudentSearch
          query={query}
          setQuery={setQuery}
          count={count}
          filters={filters}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-1.75 text-[10px] leading-3.75 font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
                Explore opportunities
              </p>

              <h2
                id="internships-heading"
                className="font-heading text-[30px] leading-normal font-extrabold tracking-[-1px] text-[#172033]"
              >
                Find an internship that fits
              </h2>

              <p className="mt-1.75 text-xs leading-4.5 text-[#778090]">
                Search verified roles from approved organisations across the
                country.
              </p>
            </div>

            <span aria-live="polite" className="text-[10px] text-[#8d94a1]">
              {count} {count === 1 ? "opportunity" : "opportunities"} shown
            </span>
          </div>

          <div className="mt-7 mb-5.5 grid gap-2.25 rounded-xl border border-[#e7e9ef] bg-white p-2.5 md:grid-cols-[minmax(0,1fr)_180px_180px]">
            <label className="flex h-11.5 items-center gap-2.5 rounded-lg border border-[#dfe2e8] px-3.25 focus-within:border-[#2448d8]">
              <svg
                aria-hidden="true"
                className="size-5 shrink-0 text-[#8a91a0]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              <input
                type="search"
                aria-label="Search internships"
                placeholder="Search by role, company or skill"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-full min-w-0 flex-1 text-xs outline-none"
              />
            </label>

            <select
              aria-label="Filter by location"
              className={selectClass}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            >
              <option value="">All locations</option>
              {["Lahore", "Islamabad", "Karachi", "Remote"].map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by work type"
              className={selectClass}
              value={workType}
              onChange={(event) => setWorkType(event.target.value)}
            >
              <option value="">All work types</option>
              {["Remote", "Hybrid", "On-site"].map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </>
      )}
      {count > 0 ? (
        <div
          className={
            portal
              ? "grid gap-3.25 sm:grid-cols-2 xl:grid-cols-3"
              : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {filteredInternships.map((role) => {
            const roleKey = `${role.company}-${role.title}`;

            return (
              <InternshipCard
                key={roleKey}
                role={role}
                portal={portal}
                isSaved={savedRoleKeys.includes(roleKey)}
                onToggleSave={() => toggleSavedRole(roleKey)}
              />
            );
          })}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-[#687085]">
          No internships match your filters. Try another skill or location.
        </p>
      )}
    </section>
  );
}
