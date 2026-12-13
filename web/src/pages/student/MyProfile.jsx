import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router";

import {
  BriefcaseBusiness,
  Building2,
  FileText,
  Plus,
  UserRound,
} from "lucide-react";

import { documentRecord } from "../../data/studentProfile";

// Profile navigation tabs
const tabs = [
  ["personal", "Personal details"],
  ["education", "Education", Building2],
  ["skills", "Skills"],
  ["experience", "Experience", BriefcaseBusiness],
  ["documents", "CV & documents", FileText],
];

// Personal information fields
const fields = [
  ["firstName", "First name", "text"],
  ["lastName", "Last name", "text"],
  ["email", "Email address", "email"],
  ["phone", "Phone number", "tel"],
  ["summary", "Professional summary", "textarea"],
];

// Reusable Tailwind CSS styles
const card =
  "min-w-0 rounded-[11px] border border-[#e7e9ef] bg-white shadow-[0_2px_6px_rgba(23,32,51,0.02)]";

const primary =
  "inline-flex h-10.25 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#2448d8] bg-[#2448d8] px-4.25 text-xs font-bold text-white shadow-[0_5px_13px_rgba(36,72,216,0.16)] hover:bg-[#1d3cbe]";

const secondary =
  "h-10.25 shrink-0 cursor-pointer rounded-lg border border-[#dfe2e9] bg-white px-4.25 text-xs font-bold text-[#485165] hover:bg-[#f7f8fb]";

const input =
  "w-full min-w-0 rounded-[7px] border border-[#dfe2e8] px-3 py-2.5 text-sm text-[#3c4556] focus:border-[#2448d8] focus:outline-none read-only:bg-[#fafbfc] read-only:text-[10px] read-only:leading-3.75 read-only:resize-none";

// Personal details component
function Details({ profile, editing = false }) {
  return (
    <div className="mt-5.5 grid gap-4 sm:grid-cols-2">
      {fields.map(([key, label, type]) => {
        const Field = type === "textarea" ? "textarea" : "input";

        return (
          <label
            key={key}
            className={`grid min-w-0 gap-1.75 font-bold text-[#626b7b] ${
              editing ? "text-xs" : "text-[9px]"
            } ${
              key === "summary" ? "sm:col-span-2" : ""
            }`}
          >
            {label}

            <Field
              name={key}
              type={Field === "input" ? type : undefined}
              defaultValue={editing ? profile[key] : undefined}
              value={editing ? undefined : profile[key]}
              required={editing}
              readOnly={!editing}
              className={
                input +
                (key === "summary"
                  ? " min-h-20.5 resize-y"
                  : "")
              }
            />
          </label>
        );
      })}
    </div>
  );
}

// Student profile card
function ProfileCard({ onPhoto }) {
  const { name, initials, profile } = useOutletContext();

  return (
    <aside className={card + " px-5.5 py-7 text-center"}>
      {/* Profile avatar */}
      <div className="relative mx-auto grid size-19.5 place-items-center rounded-full bg-[#dce3ff] text-[22px] font-extrabold text-[#3048af]">
        {profile.photo ? (
          <img
            src={profile.photo}
            alt=""
            className="size-19.5 rounded-full object-cover"
          />
        ) : (
          initials
        )}

        <button
          type="button"
          onClick={onPhoto}
          aria-label="Change profile photo"
          className="absolute right-0 bottom-0 grid size-6 cursor-pointer place-items-center rounded-full border-2 border-white bg-[#2448d8] text-white"
        >
          <Plus size={13} />
        </button>
      </div>

      {/* Student information */}
      <h2 className="mt-3.25 mb-0.75 text-base leading-5.5 font-bold wrap-anywhere">
        {name}
      </h2>

      <p className="text-[10px] text-[#727b8b]">
        Computer Science Student
      </p>

      <p className="mt-1 text-[10px] text-[#727b8b]">
        Lahore, Pakistan
      </p>

      {/* Profile completion circle */}
      <div className="mx-auto mt-6.25 mb-2.25 grid size-18.25 place-items-center rounded-full bg-[conic-gradient(#2448d8_85%,#e9ebf2_0)] ring-1">
        <div className="grid size-14.75 place-content-center rounded-full bg-white">
          <strong className="font-heading text-base leading-5.5 font-extrabold">
            85%
          </strong>

          <span className="text-[7px] text-[#969ba8]">
            complete
          </span>
        </div>
      </div>

      <b className="block text-[10px]">
        Profile strength
      </b>

      <small className="mt-1.25 block text-[8px] text-[#9298a4]">
        Complete your CV and experience to reach 100%.
      </small>
    </aside>
  );
}

// Main profile page
export default function MyProfile() {
  const { name, profile, setProfile } = useOutletContext();

  const [tab, setTab] = useState("personal");

  const [editor, setEditor] = useState(null);

  const dialog = useRef(null);

  // Get the currently selected tab
  const [, label, Icon] = tabs.find(
    ([key]) => key === tab
  );

  const personal = tab === "personal";

  const skills = tab === "skills";

  // Determine the action button text
  const action = personal
    ? "Edit details"
    : skills
      ? "Add skill"
      : "Add record";

  // Open the appropriate dialog
  function open(title, index = -1) {
    setEditor({ title, index });
  }

  // Display the dialog after React updates the editor
  useEffect(() => {
    if (editor) {
      dialog.current.showModal();
    }
  }, [editor]);

  // Handle all profile form submissions
  function save(event) {
    event.preventDefault();

    const form = event.currentTarget;

    const values = Object.fromEntries(
      new FormData(form)
    );

    // Validate empty and whitespace-only fields
    for (const key in values) {
      if (typeof values[key] !== "string") continue;

      values[key] = values[key].trim();

      if (!values[key]) {
        const field = form.elements.namedItem(key);

        field.setCustomValidity("Enter a value.");
        field.reportValidity();

        return;
      }
    }

    // Validate profile image format
    if (
      values.photo &&
      !["image/png", "image/jpeg", "image/webp"].includes(
        values.photo.type
      )
    ) {
      form.elements.photo.setCustomValidity(
        "Choose a PNG, JPEG or WebP image."
      );

      form.elements.photo.reportValidity();

      return;
    }

    // Update profile photo
    if (values.photo) {
      const reader = new FileReader();

      reader.onload = () => {
        setProfile((old) => ({
          ...old,
          photo: reader.result,
        }));
      };

      reader.readAsDataURL(values.photo);
    }

    // Update personal information
    else if (personal) {
      setProfile({
        ...profile,
        ...values,
      });
    }

    // Add a new skill
    else if (skills) {
      const alreadyExists = profile.skills.some(
        (skill) =>
          skill.toLowerCase() ===
          values.skill.toLowerCase()
      );

      if (alreadyExists) {
        form.elements.skill.setCustomValidity(
          "This skill is already listed."
        );

        form.elements.skill.reportValidity();

        return;
      }

      setProfile({
        ...profile,
        skills: [...profile.skills, values.skill],
      });
    }

    // Add or update education, experience and documents
    else {
      const records = [...profile[tab]];

      const record = values.file
        ? documentRecord(values.file)
        : values;

      if (editor.index < 0) {
        records.push(record);
      } else {
        records[editor.index] = record;
      }

      setProfile({
        ...profile,
        [tab]: records,
      });
    }

    dialog.current.close();
  }

  return (
    <>
      {/* Page heading */}
      <section className="mb-6.75 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-1.75 text-[10px] font-extrabold tracking-[1.2px] text-[#2448d8] uppercase">
            Your profile
          </p>

          <h1 className="text-[27px] leading-9.25 font-extrabold tracking-[-0.8px]">
            Build a profile that stands out
          </h1>

          <p className="mt-1.5 text-[13px] text-[#687085]">
            Keep your information complete and up to date for better matches.
          </p>
        </div>

        <button
          type="button"
          className={primary}
          onClick={() => open("Preview profile")}
        >
          <UserRound size={17} strokeWidth={1.8} />
          Preview profile
        </button>
      </section>

      {/* Main profile layout */}
      <div className="grid items-start gap-4.25 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Left profile card */}
        <ProfileCard
          onPhoto={() => open("Change profile photo")}
        />

        {/* Right profile content */}
        <section className={card}>
          {/* Profile navigation */}
          <div className="flex overflow-x-auto border-b border-[#e7e9ef] px-4.5">
            {tabs.map(([key, text]) => (
              <button
                key={key}
                type="button"
                aria-pressed={tab === key}
                onClick={() => setTab(key)}
                className="shrink-0 cursor-pointer border-b-2 border-transparent px-3.25 py-4.25 text-[10px] font-semibold text-[#7c8493] hover:text-[#2448d8] aria-pressed:border-[#2448d8] aria-pressed:text-[#2448d8]"
              >
                {text}
              </button>
            ))}
          </div>

          <div className="p-5.5">
            {/* Active tab heading */}
            <div className="flex flex-wrap items-start justify-between gap-3.75">
              <div>
                <h2 className="text-[15px] leading-5.25 font-bold">
                  {label}
                </h2>

                <p className="my-1 text-[9px] text-[#8c93a1]">
                  {personal
                    ? "Tell organisations how they can reach you."
                    : "Information shown to verified organisations."}
                </p>
              </div>

              <button
                type="button"
                className={personal ? secondary : primary}
                onClick={() => open(action)}
              >
                {!personal && <Plus size={15} />}

                {action}
              </button>
            </div>

            {/* Personal details tab */}
            {personal && (
              <Details profile={profile} />
            )}

            {/* Skills tab */}
            {skills && (
              <div className="mt-6.25 flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="flex items-center gap-2 rounded-[7px] bg-[#eef1ff] px-2.75 py-2.25 text-[10px] font-semibold wrap-anywhere text-[#3850b0]"
                  >
                    {skill}

                    <button
                      type="button"
                      aria-label={"Remove " + skill}
                      className="cursor-pointer text-[#7886c5] hover:text-red-600"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          skills: profile.skills.filter(
                            (item) => item !== skill
                          ),
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Education, experience and documents tabs */}
            {Icon &&
              profile[tab].map((record, index) => (
                <div
                  key={index}
                  className="mt-5.5 flex items-center gap-3 rounded-[9px] border border-[#e7e9ef] p-3.75"
                >
                  <span className="grid size-8.5 shrink-0 place-items-center rounded-lg bg-[#eef1ff] text-[#2448d8]">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>

                  <div className="grid min-w-0 gap-1 wrap-anywhere">
                    <strong className="text-[11px]">
                      {record.title}
                    </strong>

                    <p className="mb-1 text-[9px] text-[#858c99]">
                      {record.detail}
                    </p>
                  </div>

                  <button
                    type="button"
                    className={secondary + " ml-auto"}
                    onClick={() =>
                      open("Edit record", index)
                    }
                  >
                    Edit
                  </button>
                </div>
              ))}
          </div>
        </section>
      </div>

      {/* Reusable profile dialog */}
      <dialog
        ref={dialog}
        onClose={() => setEditor(null)}
        aria-labelledby="editor-title"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-6 text-[#172033] shadow-xl backdrop:bg-black/35"
      >
        {editor && (
          <form
            onSubmit={save}
            onInput={(event) =>
              event.target.setCustomValidity("")
            }
            className="grid gap-4 text-sm"
          >
            <h2
              id="editor-title"
              className="text-xl font-bold"
            >
              {editor.title}
            </h2>

            {/* Profile preview */}
            {editor.title === "Preview profile" ? (
              <div className="grid gap-3 wrap-anywhere">
                <strong>{name}</strong>

                <p>
                  {profile.email} · {profile.phone}
                </p>

                <p>{profile.summary}</p>

                <p>{profile.skills.join(" · ")}</p>

                {[
                  ...profile.education,
                  ...profile.experience,
                  ...profile.documents,
                ].map((item, index) => (
                  <p key={index}>
                    <b>{item.title}</b>
                    <br />
                    {item.detail}
                  </p>
                ))}
              </div>
            ) : editor.title === "Change profile photo" ? (
              /* Profile photo selection */
              <label>
                Profile photo

                <input
                  className={input}
                  type="file"
                  name="photo"
                  accept="image/png,image/jpeg,image/webp"
                  required
                />
              </label>
            ) : personal ? (
              /* Edit personal details */
              <Details profile={profile} editing />
            ) : skills ? (
              /* Add a new skill */
              <label>
                Skill

                <input
                  className={input}
                  name="skill"
                  maxLength={50}
                  required
                />
              </label>
            ) : tab === "documents" ? (
              /* Select a document */
              <label>
                Choose document

                <input
                  className={input}
                  type="file"
                  name="file"
                  accept=".pdf,.doc,.docx"
                  required
                />
              </label>
            ) : (
              /* Add or edit education and experience */
              <>
                <label>
                  {tab === "education" ? "Degree" : "Role"}

                  <input
                    className={input}
                    name="title"
                    defaultValue={
                      profile[tab][editor.index]?.title
                    }
                    required
                  />
                </label>

                <label>
                  Institution or organisation and dates

                  <input
                    className={input}
                    name="detail"
                    defaultValue={
                      profile[tab][editor.index]?.detail
                    }
                    required
                  />
                </label>
              </>
            )}

            {/* Dialog action buttons */}
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className={secondary}
                onClick={() => dialog.current.close()}
              >
                {editor.title === "Preview profile"
                  ? "Close"
                  : "Cancel"}
              </button>

              {editor.title !== "Preview profile" && (
                <button
                  type="submit"
                  className={primary}
                >
                  Save changes
                </button>
              )}
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}