import { ChevronRight } from "lucide-react";

export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  iconClass,
}) {
  return (
    <article className="flex min-h-25.75 items-center gap-3.25 rounded-[11px] border border-[#e7e9ef] bg-white p-4.5 shadow-[0_2px_5px_rgba(23,32,51,0.02)]">
      
      <span
        className={`grid size-10.75 shrink-0 place-items-center rounded-[10px] ${iconClass}`}
      >
        <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
      </span>

      <div>
        <p className="mb-0.75 text-[11px] text-[#7b8291]">
          {label}
        </p>

        <strong className="block font-heading text-[23px] leading-[1.1] font-extrabold">
          {value}
        </strong>

        <small className="mt-1.25 block text-[9px] text-[#8f95a2]">
          {hint}
        </small>
      </div>

      <ChevronRight
        size={17}
        strokeWidth={1.8}
        aria-hidden="true"
        className="ml-auto shrink-0 text-[#adb1ba]"
      />
    </article>
  );
}