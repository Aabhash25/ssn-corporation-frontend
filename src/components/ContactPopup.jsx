import { useEffect, useState } from "react";
import ContactForm from "./ContactForm";

/**
 * Small popup in the bottom-right corner with your ContactForm.
 * Opens by itself when the page loads. Doesn't block the page.
 *
 * - Desktop/tablet (640px and wider): the form shows straight away.
 * - Mobile: only a small "Get a Free Quote" button shows; tapping it opens the form.
 *
 * Usage (on any page):
 *   <ContactPopup title="Get a Free Quote" />
 *
 * Props:
 *  - title:  heading shown on the form (also the mobile button text)
 *  - delay:  milliseconds to wait before it appears (default 800)
 */
export default function ContactPopup({ title = "Get a Free Quote", delay = 800 }) {
  const [open, setOpen] = useState(false); // popup exists at all
  const [expanded, setExpanded] = useState(false); // form shown (vs. small button)
  const [visible, setVisible] = useState(false); // for the fade-in

  useEffect(() => {
    const t = setTimeout(() => {
      // Full form on desktop/tablet, small button on mobile
      setExpanded(window.matchMedia("(min-width: 640px)").matches);
      setOpen(true);
      requestAnimationFrame(() => setVisible(true));
    }, delay);
    return () => clearTimeout(t);
  }, [delay]);

  if (!open) return null;

  const fade = `transition-opacity duration-500 ${visible ? "opacity-100" : "opacity-0"}`;

  // Mobile: small button only
  if (!expanded) {
    return (
      <div className={`fixed z-[60] bottom-4 right-4 flex items-center gap-1 ${fade}`}>
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="rounded-full bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-xl hover:bg-orange-600"
        >
          {title}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Dismiss"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg leading-none text-gray-500 shadow-md hover:text-gray-900"
        >
          ×
        </button>
      </div>
    );
  }

  // Form panel
  return (
    <div
      role="dialog"
      aria-label={title}
      className={[
        "fixed z-[60] bottom-4 right-4 left-4 sm:left-auto sm:w-[22rem]",
        "max-h-[75vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-gray-200",
        fade,
        // Make ContactForm's fields tighter inside this small popup
        "[&_h2]:!text-lg [&_h2]:!mb-3",
        "[&_input]:!py-1.5 [&_textarea]:!py-1.5",
        "[&_textarea]:!h-16",
        "[&_form]:!gap-2",
        "[&_button[type=submit]]:!py-2",
      ].join(" ")}
    >
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Close"
        className="absolute right-3 top-2 z-10 p-1 text-2xl leading-none text-gray-400 hover:text-gray-900"
      >
        ×
      </button>

      <ContactForm
        title={title}
        compact
        className="p-4 pr-9"
        onSuccess={() => setTimeout(() => setOpen(false), 3500)}
      />
    </div>
  );
}