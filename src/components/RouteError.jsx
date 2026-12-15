import { useEffect, useState } from "react";
import { useRouteError } from "react-router-dom";

// After a new deploy, a tab that was already open still asks for the old files,
// which no longer exist. Reloading the page picks up the new ones.
// SyntaxError: an old page-data file came back as HTML instead of JSON.
const isStaleBuild = (error) =>
  error?.name === "SyntaxError" ||
  /dynamically imported module|importing a module script failed|preload CSS/i.test(
    error?.message || "",
  );

const KEY = "stale-build-reload";

export default function RouteError() {
  const error = useRouteError();
  const [reloading, setReloading] = useState(() => isStaleBuild(error));

  useEffect(() => {
    console.error(error);
    if (!isStaleBuild(error)) return;

    // Reload only once in 30 seconds, so a real fault can't loop forever
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY)) > 30000) {
        sessionStorage.setItem(KEY, String(Date.now()));
        window.location.reload();
        return;
      }
    } catch {
      // storage is blocked: fall through to the manual button
    }
    setReloading(false);
  }, [error]);

  if (reloading) return null;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4 text-center">
      <p className="text-gray-600 text-lg">Something went wrong.</p>
      <button
        onClick={() => window.location.reload()}
        className="bg-yellow-500 hover:bg-yellow-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition"
      >
        Reload page
      </button>
    </div>
  );
}
