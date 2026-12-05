import { useEffect, useState } from "react";
import ContactForm from "./ContactForm";

/**
 * Contact popup with your ContactForm.
 * Opens by itself when the page loads.
 *
 * - Desktop/tablet (640px and wider): small panel in the bottom-right corner
 *   with the form showing straight away.
 * - Mobile: a full-width bar at the bottom with "Call Us" and
 *   "Talk to an Engineer". Tapping "Talk to an Engineer" slides the form up
 *   as a bottom sheet with large, easy-to-tap fields.
 *
 * Usage (on any page):
 *   <ContactPopup title="Talk to an Engineer" phone="(919) 703-0222" />
 *
 * Props:
 *  - title:  heading shown on the form (also the mobile button text)
 *  - phone:  phone number for the "Call Us" buttons (leave out to hide them)
 *  - delay:  milliseconds to wait before it appears (default 800)
 */

// Phone icon used by the call buttons
function PhoneIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
    </svg>
  );
}

export default function ContactPopup({ title = "Talk to an Engineer", phone, delay = 800 }) {
  const [open, setOpen] = useState(false); // popup exists at all
  const [expanded, setExpanded] = useState(false); // form shown (vs. small bar)
  const [visible, setVisible] = useState(false); // for the fade-in
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      const mobile = !window.matchMedia("(min-width: 640px)").matches;
      setIsMobile(mobile);
      // Full form on desktop/tablet, bottom bar on mobile
      setExpanded(!mobile);
      setOpen(true);
      requestAnimationFrame(() => setVisible(true));
    }, delay);
    return () => clearTimeout(t);
  }, [delay]);

  // Mobile: stop the page scrolling behind the open form
  useEffect(() => {
    if (!(open && isMobile && expanded)) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, isMobile, expanded]);

  if (!open) return null;

  const fade = `transition-opacity duration-500 ${visible ? "opacity-100" : "opacity-0"}`;

  // "tel:" link needs digits only, e.g. "tel:9197030222"
  const telHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  const callUsBlock = (extraClass = "") =>
    telHref && (
      <div className={`px-5 pb-5 ${extraClass}`}>
        <div className="mb-3 flex items-center gap-2 text-xs text-gray-400">
          <span className="h-px flex-1 bg-gray-200" />
          or
          <span className="h-px flex-1 bg-gray-200" />
        </div>
        <a
          href={telHref}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-orange-500 px-4 py-3 text-base font-semibold text-orange-600 transition hover:bg-orange-500 hover:text-white active:bg-orange-50"
        >
          <PhoneIcon className="h-5 w-5" />
          Call Us: {phone}
        </a>
      </div>
    );

  const onSuccess = () => setTimeout(() => setOpen(false), 3500);

  // ---------- MOBILE ----------
  if (isMobile) {
    // Bottom bar
    if (!expanded) {
      return (
        <div
          className={`fixed inset-x-0 bottom-0 z-[60] border-t border-gray-200 bg-white/95 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.12)] backdrop-blur ${fade}`}
        >
          <div className="flex items-center gap-2">
            {telHref && (
              <a
                href={telHref}
                aria-label={`Call us at ${phone}`}
                className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-orange-500 py-3 text-[15px] font-bold text-orange-600 active:bg-orange-50"
              >
                <PhoneIcon />
                Call Us
              </a>
            )}
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="flex-[1.5] whitespace-nowrap rounded-xl bg-orange-500 py-3.5 text-[15px] font-bold text-white shadow-md active:bg-orange-600"
            >
              {title}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Dismiss"
              className="flex h-10 w-7 shrink-0 items-center justify-center text-2xl leading-none text-gray-400 active:text-gray-900"
            >
              ×
            </button>
          </div>
        </div>
      );
    }

    // Bottom sheet with the form
    return (
      <>
        <style>{`
          @keyframes ssn-sheet-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
          @keyframes ssn-fade-in { from { opacity: 0; } to { opacity: 1; } }
        `}</style>

        {/* Dim background: tap to go back to the bar */}
        <div
          className="fixed inset-0 z-[60] bg-black/50 animate-[ssn-fade-in_.25s_ease-out]"
          onClick={() => setExpanded(false)}
          aria-hidden="true"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className={[
            "fixed inset-x-0 bottom-0 z-[61] max-h-[90vh] overflow-y-auto rounded-t-3xl bg-white shadow-2xl",
            "pb-[env(safe-area-inset-bottom)] animate-[ssn-sheet-up_.3s_ease-out]",
            // Bigger, easier-to-tap fields on mobile.
            // text-base (16px) also stops iPhones zooming in when a field is tapped.
            "[&_h2]:!text-2xl [&_h2]:!mb-4",
            "[&_input]:!text-base [&_input]:!py-3 [&_input]:!rounded-xl",
            "[&_textarea]:!text-base [&_textarea]:!py-3 [&_textarea]:!rounded-xl [&_textarea]:!h-28",
            "[&_form]:!gap-3",
            "[&_button[type=submit]]:!py-3.5 [&_button[type=submit]]:!text-base [&_button[type=submit]]:!rounded-xl",
          ].join(" ")}
        >
          {/* Grab handle */}
          <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-gray-300" />

          <button
            type="button"
            onClick={() => setExpanded(false)}
            aria-label="Close"
            className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full text-3xl leading-none text-gray-400 active:bg-gray-100 active:text-gray-900"
          >
            ×
          </button>

          <ContactForm
            title={title}
            compact
            submitLabel="Request a Call Back"
            note="We'll call you back within 1 business day."
            className="px-5 pt-3 pb-5"
            onSuccess={onSuccess}
          />

          {callUsBlock()}
        </div>
      </>
    );
  }

  // ---------- DESKTOP / TABLET ----------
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
        submitLabel="Request a Call Back"
        note="We'll call you back within 1 business day."
        className="p-4 pr-9"
        onSuccess={onSuccess}
      />

      {/* Call Us: tablets only (on desktop the top bar shows the phone) */}
      {callUsBlock("lg:hidden [&_a]:!py-2 [&_a]:!text-sm")}
    </div>
  );
}