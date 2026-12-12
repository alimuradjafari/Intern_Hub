import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

export default function AuthHeader({
  subtitle,
  title,
  description,
}) {
  return (
    <div className="mb-6 lg:mb-6.25">
      {/* Back button */}
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2
        text-sm text-[#7b8391] transition-colors
        hover:text-[#2448d8]
        lg:mb-6.25 lg:text-[9px]"
      >
        <ArrowLeft className="size-4 lg:size-3" />
        Back
      </Link>

      {/* Subtitle */}
      <p
        className="text-[11px] font-extrabold
        tracking-[1.2px] text-[#2448d8] uppercase
        lg:text-[10px]"
      >
        {subtitle}
      </p>

      {/* Main heading */}
      <h1
        className="mt-2.5 font-heading text-[26px]
        leading-tight font-extrabold tracking-[-0.9px]
        text-[#172033] sm:text-[30px]
        lg:text-[29px] lg:leading-10"
      >
        {title}
      </h1>

      {/* Description */}
      <p
        className="mt-2 text-sm leading-[1.55]
        text-[#7b8392] lg:text-[11px]"
      >
        {description}
      </p>
    </div>
  );
}