import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Outlet,
  useLocation,
  Link,
} from "react-router";

import Footer from "../components/Footer";

import DashboardHeader from "../components/dashboard/DashboardHeader";

import DashboardSidebar from "../components/dashboard/DashboardSidebar";

import { useAuth } from "../auth/AuthProvider";

import {
  request,
  completeness,
  describeError,
} from "../student/client";

export default function DashboardLayout({ items }) {
  const { session, renew } = useAuth();

  const [data, setData] = useState(null);

  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);

  const [photo, setPhoto] = useState("");

  const sequence = useRef(0);

  const inFlight = useRef(false);

  const { pathname } = useLocation();

  const call = useCallback(
    async (...args) => {
      try {
        return await request(
          session.accessToken,
          ...args,
        );
      } catch (error) {
        if (error.status !== 401) {
          throw error;
        }

        const fresh = await renew();

        if (
          !fresh ||
          fresh.account.id !== session.account.id
        ) {
          throw new Error("Please sign in again.");
        }

        return request(
          fresh.accessToken,
          ...args,
        );
      }
    },
    [session, renew],
  );

  const load = useCallback(async () => {
    const key = ++sequence.current;

    try {
      const result = await call();

      if (key === sequence.current) {
        setData(result);

        setError("");
      }
    } catch (error) {
      if (key === sequence.current) {
        setError(describeError(error));
      }
    }
  }, [call]);

  useEffect(() => {
    load();

    function sync() {
      if (
        !document.hidden &&
        !inFlight.current
      ) {
        load();
      }
    }

    const timer = setInterval(sync, 60000);

    window.addEventListener("focus", sync);

    return () => {
      sequence.current++;

      clearInterval(timer);

      window.removeEventListener("focus", sync);
    };
  }, [load, pathname]);

  const photoVersion = data?.documents.find(
    (document) => document.slot === "photo",
  )?.updatedAt;

  useEffect(() => {
    let active = true;

    let url;

    setPhoto("");

    if (photoVersion) {
      call("/files/photo")
        .then((blob) => {
          if (active) {
            url = URL.createObjectURL(blob);

            setPhoto(url);
          }
        })
        .catch((error) => {
          if (active) {
            setError(describeError(error));
          }
        });
    }

    return () => {
      active = false;

      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [photoVersion, call]);

  async function change(
    path,
    method = "POST",
    body,
  ) {
    if (inFlight.current) {
      return false;
    }

    inFlight.current = true;

    setBusy(true);

    setError("");

    try {
      const result = await call(path, method, body);

      await load();

      return result ?? true;
    } catch (error) {
      setError(describeError(error));

      return false;
    } finally {
      setBusy(false);

      inFlight.current = false;
    }
  }

  async function download(documentFile) {
    try {
      const blob = await call(
        "/files/" + documentFile.slot,
      );

      const url = URL.createObjectURL(blob);

      const anchor = document.createElement("a");

      anchor.href = url;

      anchor.download = documentFile.title;

      anchor.click();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 30000);
    } catch (error) {
      setError(describeError(error));
    }
  }

  if (!data) {
    return (
      <main
        role="status"
        className="p-10 text-center text-sm"
      >
        {error || "Loading your student portal..."}

        {error && (
          <button
            onClick={load}
            className="ml-3 text-blue-700 underline"
          >
            Retry
          </button>
        )}
      </main>
    );
  }

  const {
    applications,
    tickets,
    roles,
  } = data;

  const documents = data.documents
    .filter((file) => file.slot !== "photo")
    .map((file) => ({
      ...file,

      detail: `${Math.ceil(file.size / 1024)} KB`,
    }));

  const profile = {
    ...data.profile,

    documents,

    photo,
  };

  const name =
    [profile.firstName, profile.lastName]
      .filter(Boolean)
      .join(" ") ||
    profile.email.split("@")[0];

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const active = applications.filter((item) =>
    [
      "Submitted",
      "Shortlisted",
      "Interview",
    ].includes(item.status),
  ).length;

  const nav = items.map((item) =>
    item.path === "applications"
      ? {
          ...item,

          badge: active,
        }
      : item,
  );

  const saved = roles.filter((role) =>
    profile.saved.includes(role._id),
  );

  const notices = [
    ...applications.map((application) => ({
      date: application.updatedAt,

      label:
        application.title +
        " · " +
        application.status,

      path:
        application.status === "Selected"
          ? "workspace"
          : "applications",
    })),

    ...tickets.map((ticket) => ({
      date: ticket.updatedAt,

      label: "Support · " + ticket.status,

      path: "support",
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const context = {
    name,

    initials,

    profile,

    roles,

    applications,

    tickets,

    busy,

    error,

    active,

    saved,

    change,

    download,

    reload: load,

    strength: completeness(profile),
  };

  return (
    <div className="min-h-dvh bg-[#f7f8fb] text-[#172033]">
      <DashboardSidebar items={nav} />

      <div className="min-w-0 lg:ml-63">
        <DashboardHeader
          name={name}
          initials={initials}
          role="Student"
          items={nav}
          notices={notices}
          hasUnread={notices.some(
            (notice) =>
              notice.date > profile.readAt,
          )}
          onRead={() =>
            change("/notifications/read", "PUT")
          }
        />

        <main className="mx-auto max-w-400 px-5 pt-6 sm:px-7 lg:px-9.5 lg:pt-8.5">
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border
              border-red-200 bg-red-50 p-3
              text-sm text-red-700"
            >
              {error}

              <button
                onClick={load}
                className="ml-3 underline"
              >
                Refresh
              </button>
            </div>
          )}

          {notices.some(
            (notice) =>
              notice.date > profile.readAt,
          ) && (
            <details className="mb-4 rounded-xl border border-[#e7e9ef] bg-white p-4 text-xs">
              <summary className="cursor-pointer font-bold text-[#2448d8]">
                Recent notifications
              </summary>

              {notices.map((notice, index) => (
                <Link
                  key={index}
                  to={notice.path}
                  className="mt-3 block"
                >
                  {notice.label}
                </Link>
              ))}

              <button
                onClick={() =>
                  change(
                    "/notifications/read",
                    "PUT",
                  )
                }
                className="mt-3 text-[#2448d8]"
              >
                Mark as read
              </button>
            </details>
          )}

          <Outlet context={context} />

          <Footer portal />
        </main>
      </div>
    </div>
  );
}
