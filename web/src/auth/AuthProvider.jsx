import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

import { Navigate, Outlet } from "react-router";

import { postAuth, refresh } from "./api";

const Auth = createContext(null);

export const useAuth = () => useContext(Auth);

// Portal destinations

const home = {
  student: "/student/dashboard",
  organisation: "/organisation/overview",
  admin: "/admin/overview",
};

// Sign-in destinations

const loginPath = {
  student: "/login",
  organisation: "/login?role=organisation",
  admin: "/admin/login",
};

// Role-based route protection

export function Access({ role }) {
  const { session } = useAuth();

  const actual = session?.account.role;

  if (actual === role) {
    return <Outlet key={session?.account.id} />;
  }

  return <Navigate replace to={actual ? home[actual] : loginPath[role]} />;
}

// Authentication provider

export default function AuthProvider() {
  const [session, setSession] = useState(undefined);

  const [failed, setFailed] = useState(false);

  const channel = useRef(null);

  // Restore session after page refresh

  useEffect(() => {
    let active = true;

    const bus = new BroadcastChannel("internhub-auth");

    channel.current = bus;

    bus.onmessage = () => {
      window.location.reload();
    };

    refresh().then(
      (data) => {
        if (active) {
          setSession(data);
        }
      },
      () => {
        if (active) {
          setFailed(true);
        }
      },
    );

    return () => {
      active = false;

      bus.close();

      channel.current = null;
    };
  }, []);

  // Automatically renew access token

  useEffect(() => {
    if (!session) return;

    let active = true;

    const timer = setTimeout(
      () => {
        refresh().then(
          (data) => {
            if (active) {
              setSession(data);
            }
          },
          () => {
            if (active) {
              setFailed(true);
            }
          },
        );
      },
      14 * 60 * 1000,
    );

    return () => {
      active = false;

      clearTimeout(timer);
    };
  }, [session]);

  const renew = useCallback(async () => {
    const result = await refresh();

    setSession(result);

    return result;
  }, []);

  // Login
  async function signIn(details) {
    const result = await postAuth("/login", details);

    setSession(result);

    channel.current?.postMessage("login");
  }

  // Logout

  async function signOut() {
    await postAuth("/logout");

    setSession(null);

    channel.current?.postMessage("logout");
  }

  // Authentication service unavailable

  if (failed) {
    return (
      <div role="alert" className="p-8 text-center">
        Cannot check your session. Check your connection.{" "}
        <button
          className="text-blue-700 underline"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    );
  }

  // Checking existing session

  if (session === undefined) {
    return (
      <p role="status" className="p-8 text-center">
        Checking session…
      </p>
    );
  }

  return (
    <Auth.Provider
      value={{
        session,
        signIn,
        signOut,
        renew,
      }}
    >
      <Outlet />
    </Auth.Provider>
  );
}
