import { useState } from "react";
import { Link } from "react-router";

import {
  ArrowRight,
  ChevronDown,
  Copy,
  MessageSquare,
  Search,
} from "lucide-react";

// Frequently asked questions
const questions = [
  {
    question: "How do I replace my CV?",
    answer:
      "Open CV & documents in My profile. Choose Edit beside the first document, select a PDF, DOC or DOCX file and save your changes. Add record keeps the current CV and adds another document.",
    page: "My profile",
    path: "profile",
  },

  {
    question: "How do I update my skills?",
    answer:
      "Select Skills, then Add skill. Enter one skill and save it. Use the × beside a skill to remove it.",
    page: "My profile",
    path: "profile",
  },

  {
    question: "How can I find remote internships?",
    answer:
      "Set Work type to Remote. If you see no matches, clear the location and other filters, then try a skill such as Figma.",
    page: "Explore internships",
    path: "internships",
  },

  {
    question: "Where can I check my application status?",
    answer:
      "Find the company in My applications. The column shows its current stage. Select the arrow on the card to see when it was last updated.",
    page: "My applications",
    path: "applications",
  },

  {
    question: "Can I download my application history?",
    answer:
      "Choose Download summary in My applications to save a CSV of the listed roles, companies, stages and days since the last update.",
    page: "My applications",
    path: "applications",
  },

  {
    question: "How do I practise submitting a task?",
    answer:
      "Choose New submission, select an open task and enter a work summary. Save practice submission keeps the note on that page until you leave or refresh. Your mentor won’t receive it.",
    page: "Internship workspace",
    path: "workspace",
  },
];

// Shared card styling
const card =
  "min-w-0 rounded-[11px] border border-[#e7e9ef] bg-white p-5.5 shadow-[0_2px_6px_rgba(23,32,51,0.02)]";

// Support message component
function SupportDraft() {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(
        message.trim()
      );

      setStatus(
        "Message copied. You can paste it into an email."
      );
    } catch {
      setStatus(
        "Select the message and copy it manually."
      );
    }
  }

  return (
    <aside className={card}>
      <span className="mb-3 grid size-9 place-items-center rounded-lg bg-[#eef1ff] text-[#2448d8]">
        <MessageSquare
          size={18}
          aria-hidden="true"
        />
      </span>

      <h2 className="text-[15px] font-bold">
        Still need help?
      </h2>

      <p className="mt-1 text-xs leading-5 text-[#687085]">
        Draft a message to copy into an email. This page
        won’t send it or save it when you leave.
      </p>

      <label className="mt-4 block text-xs font-bold">
        What happened?

        <textarea
          rows={5}
          maxLength={1500}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setStatus("");
          }}
          placeholder="Which page were you on? What did you try? Leave out passwords."
          className="mt-2 block w-full resize-y rounded-lg border border-[#dfe2e8] p-3 text-sm font-normal focus:border-[#2448d8] focus:outline-none"
        />
      </label>

      <button
        type="button"
        onClick={copyMessage}
        disabled={!message.trim()}
        className="mt-4 inline-flex h-10.25 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2448d8] text-xs font-bold text-white hover:bg-[#1d3cbe] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Copy size={15} aria-hidden="true" />

        Copy message
      </button>

      <p
        role="status"
        className="text-xs text-[#485165] not-empty:mt-3"
      >
        {status}
      </p>
    </aside>
  );
}

// Main Help Centre page
export default function HelpCentre() {
  const [query, setQuery] = useState("");

  // Prepare search keywords
  const terms = query
    .toLowerCase()
    .trim()
    .split(/\s+/);

  // Filter questions based on search keywords
  const results = questions.filter(
    ({ question, answer, page }) => {
      const text = [question, answer, page]
        .join(" ")
        .toLowerCase();

      return terms.every((term) =>
        text.includes(term)
      );
    }
  );

  return (
    <>
      {/* Page heading */}
      <div className="mb-6.75">
        <p className="mb-1.75 text-[10px] font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
          Help centre
        </p>

        <h1 className="text-[27px] leading-9.25 font-extrabold tracking-[-0.8px]">
          How can we help?
        </h1>

        <p className="mt-1.5 text-[13px] text-[#687085]">
          Find answers about your profile, applications
          and internship tasks.
        </p>
      </div>

      {/* Main layout */}
      <div className="grid items-start gap-4.25 lg:grid-cols-[minmax(0,1fr)_290px]">
        {/* Frequently asked questions */}
        <section className={card}>
          <h2 className="text-[15px] font-bold">
            Frequently asked questions
          </h2>

          {/* Search field */}
          <label className="mt-4 flex h-11 items-center gap-2.5 rounded-lg border border-[#dfe2e8] px-3 focus-within:border-[#2448d8]">
            <Search
              size={17}
              className="shrink-0 text-[#8a91a0]"
              aria-hidden="true"
            />

            <input
              type="search"
              aria-label="Search help topics"
              placeholder="Search help topics"
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              className="h-full min-w-0 flex-1 text-sm outline-none"
            />
          </label>

          {/* Search result count */}
          <p
            role="status"
            className="mt-3 text-[11px] text-[#687085]"
          >
            {results.length}{" "}
            {results.length === 1
              ? "question"
              : "questions"}{" "}
            found
          </p>

          {/* Empty search results */}
          {results.length === 0 && (
            <div className="mt-4 text-sm">
              Try a shorter search or{" "}

              <button
                type="button"
                onClick={() => setQuery("")}
                className="cursor-pointer font-bold text-[#2448d8] hover:underline"
              >
                show all questions
              </button>
            </div>
          )}

          {/* FAQ accordion */}
          <div className="mt-2 divide-y divide-[#e7e9ef]">
            {results.map(
              ({ question, answer, page, path }) => (
                <details
                  key={question}
                  name="student-help"
                  className="group"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[13px] font-bold hover:text-[#2448d8] [&::-webkit-details-marker]:hidden">
                    {question}

                    <ChevronDown
                      size={16}
                      aria-hidden="true"
                      className="shrink-0 text-[#687085] transition-transform group-open:rotate-180"
                    />
                  </summary>

                  <p className="text-xs leading-5 text-[#596477]">
                    {answer}
                  </p>

                  <Link
                    to={"../" + path}
                    className="mt-3 mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#2448d8] hover:underline"
                  >
                    {page}

                    <ArrowRight
                      size={14}
                      aria-hidden="true"
                    />
                  </Link>
                </details>
              )
            )}
          </div>
        </section>

        {/* Support message card */}
        <SupportDraft />
      </div>
    </>
  );
}