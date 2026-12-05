import React, { useState } from "react";

const initialValues = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

/**
 * Reusable contact form (form + success modal only).
 *
 * Props:
 *  - title:      heading shown above the form. Pass null/"" to hide it.
 *  - compact:    smaller padding, inputs and message box.
 *  - className:  classes for the outer wrapper. Defaults to the white card style.
 *  - onSuccess:  optional callback fired after a successful submit.
 *  - submitLabel: text on the submit button (default "Request a Call Back").
 *  - note:       small text shown under the button. Leave out to hide it.
 */
const ContactForm = ({
  title = "Talk to an Engineer",
  compact = false,
  className,
  onSuccess,
  submitLabel = "Request a Call Back",
  note,
}) => {
  const [values, setValues] = useState(initialValues);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const inputClass = compact
    ? "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 outline-none font-roboto text-sm"
    : "w-full px-5 py-4 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-orange-400 outline-none font-roboto text-lg";

  const wrapperClass =
    className ??
    (compact
      ? "bg-white rounded-3xl shadow-xl p-5 sm:p-6"
      : "bg-white rounded-3xl shadow-xl p-8 sm:p-12");

  const gapClass = compact ? "gap-3" : "gap-4";

  // In compact mode the form is a 2-column grid: these fields take a full row.
  const fullRow = compact ? "sm:col-span-2" : "";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      message: values.message,
    };

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}contact/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        // Google Ads / GTM conversion event (success only)
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "contact_submitted" });

        setShowSuccessModal(true);
        setValues(initialValues);
        setTimeout(() => setShowSuccessModal(false), 3500);
        if (onSuccess) onSuccess();
      } else {
        alert("Failed to send message.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to send message.");
    }

    setLoading(false);
  };

  return (
    <>
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[70]">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm text-center">
            <h2 className="text-2xl font-playfair font-bold text-green-600 mb-3">
              Message Sent!
            </h2>
            <p className="text-gray-700 font-roboto mb-6">
              We have received your message. Our team will contact you shortly.
            </p>

            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div className={wrapperClass}>
        {title && (
          <h2
            className={`font-playfair font-bold text-gray-900 ${
              compact ? "text-xl sm:text-2xl mb-3" : "text-2xl sm:text-3xl mb-6"
            }`}
          >
            {title}
          </h2>
        )}

        <form
          className={
            compact
              ? `grid grid-cols-1 sm:grid-cols-2 ${gapClass}`
              : "space-y-6"
          }
          onSubmit={handleSubmit}
        >
          {/* Compact: Name on its own row, then Email | Phone side by side */}
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={values.name}
            onChange={handleChange}
            className={`${inputClass} ${fullRow}`}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={values.email}
            onChange={handleChange}
            className={inputClass}
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="Your Phone Number"
            value={values.phone}
            onChange={handleChange}
            className={inputClass}
            required
            minLength={7}
            maxLength={20}
            pattern="\+?[\d\s\-().]{7,20}"
            title="Enter a valid phone number, e.g. +1 (555) 123-4567"
          />

          <textarea
            name="message"
            placeholder="Your Message"
            value={values.message}
            onChange={handleChange}
            className={`${inputClass} resize-none ${
              compact ? `${fullRow} h-24` : "h-40"
            }`}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full flex items-center justify-center bg-orange-500 hover:bg-orange-600 text-white font-bold transition-colors ${
              compact
                ? `${fullRow} py-2.5 rounded-lg text-sm`
                : "py-4 rounded-2xl text-lg"
            } ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            {loading ? (
              <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              submitLabel
            )}
          </button>

          {note && (
            <p
              className={`text-center text-gray-500 font-roboto ${
                compact ? `${fullRow} text-xs -mt-1` : "text-sm"
              }`}
            >
              {note}
            </p>
          )}
        </form>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .font-roboto { font-family: "Roboto", sans-serif; }
        .font-playfair { font-family: "Playfair Display", serif; }
      `,
        }}
      />
    </>
  );
};

export default ContactForm;