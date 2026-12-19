import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";

import StatCard from "../../components/dashboard/StatCard";
import { colors } from "../../data/organisation";

export const card =
  "min-w-0 rounded-[11px] border border-[#e7e9ef] bg-white shadow-[0_2px_6px_#17203305]";

export const blue =
  "inline-flex h-10.25 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2448d8] px-4.5 text-xs font-bold text-white shadow-[0_5px_13px_#2448d829] hover:bg-[#1d3cbe]";

export const outline =
  "h-10.25 cursor-pointer rounded-lg border border-[#dfe2e9] bg-white px-4 text-xs font-bold text-[#485165] hover:border-[#2448d8]";

export const link =
  "inline-flex cursor-pointer items-center gap-1.5 font-bold text-[#2448d8] hover:underline";


// PAGE HEADING

export function Heading({ tag, title, sub, children }) {
  return (
    <div className="mb-6.75 flex flex-wrap items-end justify-between gap-5">
      <div className="min-w-0 wrap-anywhere">
        <p className="mb-1.75 text-[10px] font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
          {tag}
        </p>

        <h1 className="text-[27px] leading-9.25 font-extrabold tracking-[-0.8px]">
          {title}
        </h1>

        <p className="mt-1.5 text-[13px] text-[#687085]">
          {sub}
        </p>
      </div>

      {children}
    </div>
  );
}


// STATISTICS

export function Stats({ rows }) {
  return (
    <div className="mb-4.25 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {rows.map(
        ([icon, label, value, hint, action, color], i) => (
          <div key={label} className="relative">
            <StatCard
              icon={icon}
              label={label}
              value={value}
              hint={hint}
              iconClass={colors[color ?? i]}
            />

            <button
              type="button"
              aria-label={"View " + label}
              onClick={action}
              className="absolute inset-0 cursor-pointer rounded-[11px] hover:ring-1 hover:ring-[#cdd6ff]"
            />
          </div>
        ),
      )}
    </div>
  );
}


// STATUS BADGE

export function Badge({ text }) {
  const color = [
    "Draft",
    "Needs attention",
    "Open",
    "Changes requested",
  ].includes(text)
    ? colors[2]
    : ["Closed", "Rejected"].includes(text)
      ? "bg-gray-100 text-gray-600"
      : colors[3];

  return (
    <span
      className={
        "w-fit rounded-full px-2 py-1 text-[10px] font-bold lg:text-[8px] " +
        color
      }
    >
      {text}
    </span>
  );
}


// REUSABLE FORM FIELD

export function Field({
  label,
  name,
  value = "",
  type = "text",
  options,
  optional,
  readOnly,
}) {
  const Tag = options
    ? "select"
    : type === "area"
      ? "textarea"
      : "input";

  return (
    <label className="grid min-w-0 gap-1.75 text-xs font-bold text-[#626b7b] lg:text-[9px]">
      {label}

      <Tag
        aria-label={label}
        name={name}
        type={Tag === "input" ? type : undefined}
        required={!optional && !readOnly}
        readOnly={readOnly}
        defaultValue={value}
        className={
          "w-full min-w-0 rounded-[7px] border border-[#dfe2e8] px-3 py-2.5 text-sm text-[#3c4556] focus:outline-[#2448d8] " +
          (readOnly
            ? "resize-none bg-[#fafbfc] lg:text-[10px] lg:leading-3.75 "
            : "") +
          (type === "area" ? "min-h-20.5" : "")
        }
      >
        {options?.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Tag>
    </label>
  );
}


// REUSABLE MODAL

export function Modal({ model, close }) {
  const ref = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  async function submit(event) {
    event.preventDefault();

    if (!model.save) {
      close();
      return;
    }

    const data = {};

    for (const [key, value] of new FormData(
      event.currentTarget,
    )) {
      data[key] = value.trim();

      if (
        !data[key] &&
        event.currentTarget.elements.namedItem(key).required
      ) {
        setError("Please complete all required fields.");
        return;
      }
    }

    const problem = await model.save(data);

    if (problem) {
      setError(problem);
    } else {
      close();
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="org-title"
      onCancel={close}
      className="fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-[#172033] shadow-xl backdrop:bg-black/35"
    >
      <h2
        id="org-title"
        className="mb-4 text-lg font-bold"
      >
        {model.title}
      </h2>

      <form
        onSubmit={submit}
        className="grid min-w-0 grid-cols-1 gap-3 text-sm wrap-anywhere"
      >
        {model.content}

        {error && (
          <p role="alert" className="text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="mt-2 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className={outline}
            onClick={close}
          >
            {model.save ? "Cancel" : "Close"}
          </button>

          {model.save && (
            <button type="submit" className={blue}>
              {model.button || "Save changes"}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}


// PAGINATION

export function Pages({
  items,
  render,
  grid = "",
  size = 4,
}) {
  const [page, setPage] = useState(0);

  const count = Math.ceil(items.length / size);

  const current = Math.max(
    0,
    Math.min(page, count - 1),
  );

  if (!items.length) {
    return (
      <p className="p-6 text-center text-xs text-[#687085]">
        No matching records.
      </p>
    );
  }

  return (
    <>
      <div className={grid}>
        {items
          .slice(
            current * size,
            (current + 1) * size,
          )
          .map(render)}
      </div>

      {count > 1 && (
        <div className="flex items-center justify-end gap-4 px-4 py-3 text-xs">
          <button
            type="button"
            className={link + " disabled:opacity-40"}
            disabled={!current}
            onClick={() => setPage(current - 1)}
          >
            Previous
          </button>

          <span>
            {current + 1} / {count}
          </span>

          <button
            type="button"
            className={link + " disabled:opacity-40"}
            disabled={current + 1 >= count}
            onClick={() => setPage(current + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}


// SEARCH AND FILTERS

export function Tools({
  placeholder,
  query,
  change,
  filters,
  count,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.25 border-b border-[#e7e9ef] px-4.5 py-3.5">
      <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-[#dfe2e8] px-2.5 focus-within:border-[#2448d8] sm:w-75">
        <Search
          size={16}
          className="text-[#8a91a0]"
        />

        <input
          type="search"
          aria-label={placeholder}
          placeholder={placeholder}
          value={query}
          onChange={(event) =>
            change("q", event.target.value)
          }
          className="min-w-0 flex-1 text-xs outline-none lg:text-[10px]"
        />
      </label>

      {filters.map(([key, label, options, value]) => (
        <select
          key={key}
          aria-label={label}
          value={value}
          onChange={(event) =>
            change(key, event.target.value)
          }
          className="h-8.5 max-w-full rounded-lg border border-[#dfe2e8] px-2 text-[11px] text-[#626b7b] lg:text-[9px]"
        >
          <option value="">{label}</option>

          {options.map(([id, text]) => (
            <option key={id} value={id}>
              {text}
            </option>
          ))}
        </select>
      ))}

      <span
        className="ml-auto text-[10px] text-[#788193]"
        role="status"
      >
        {count}
      </span>
    </div>
  );
}
