import { useRef } from "react";
import { documentRecord } from "../../data/studentProfile";
import { useOutletContext } from "react-router";
import { Bookmark, Check, Clock, FileText } from "lucide-react";
import StatCard from "../../components/dashboard/StatCard";
import MatchingCard from "../../components/dashboard/MatchingCard";
import { applicationCounts } from "../../data/studentStats";

const stats = [
  {
    label: "Applications",
    value: applicationCounts.total,
    hint: `${applicationCounts.active} active`,
    icon: FileText,
    iconClass: "bg-[#edf1ff] text-[#3453d4]",
  },
  {
    label: "Interviews",
    value: 2,
    hint: "1 this week",
    icon: Clock,
    iconClass: "bg-[#fff4dc] text-[#bd7a10]",
  },
  {
    label: "Profile strength",
    value: "85%",
    hint: "Looking good",
    icon: Check,
    iconClass: "bg-[#eaf8f2] text-[#13815d]",
  },
  {
    label: "Saved roles",
    value: 12,
    hint: "4 closing soon",
    icon: Bookmark,
    iconClass: "bg-[#f5ebfa] text-[#9750aa]",
  },
];

export default function StudentDashboard() {
  const { name, profile, setProfile } = useOutletContext();
  const firstName = name.split(" ")[0];

  const cvInput = useRef(null);
  const cv = profile.documents[0].file;

  function selectCv(event) {
    const file = event.target.files[0];

    if (!file) return;

    setProfile((old) => ({
      ...old,

      documents: [documentRecord(file), ...old.documents.slice(1)],
    }));
  }

  function openCvPicker() {
    cvInput.current?.click();
  }

  return (
    <>
      {/* Dashboard heading */}
      <section className="mb-6.75 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-1.75 text-[10px] font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
            Friday, 28 November
          </p>

          <h1 className="text-[27px] leading-9.25 font-extrabold tracking-[-0.8px]">
            Good morning, {firstName}
          </h1>

          <p className="mt-1.5 text-[13px] text-[#687085]">
            Here’s what’s happening with your internship journey.
          </p>
        </div>

        <input
          ref={cvInput}
          type="file"
          accept=".pdf,.doc,.docx"
          hidden
          onChange={selectCv}
        />

        <button
          type="button"
          onClick={openCvPicker}
          className="inline-flex h-10.25 cursor-pointer items-center gap-2 rounded-lg border border-[#2448d8] bg-[#2448d8] px-4.25 text-xs font-bold text-white shadow-[0_5px_13px_rgba(36,72,216,0.16)] hover:bg-[#1d3cbe]"
        >
          <FileText size={17} strokeWidth={1.8} />
          Upload your CV
        </button>
      </section>

      {/* Statistics cards */}
      <section
        aria-label="Student overview"
        className="mb-4.25 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <MatchingCard onChooseCv={openCvPicker} fileName={cv?.name} />
    </>
  );
}
