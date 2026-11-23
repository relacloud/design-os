// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
"use client";
import * as React from "react";
import { useState } from "react";

function Contact(props) {
  const [submitted, setSubmitted] = useState(() => false);

  function submit() {
    setSubmitted(true);
  }

  return (
    <div
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        display: "contents",
      }}
    >
      <section className="px-6 @md:px-10 py-16 @md:py-20">
        <div className="max-w-lg mx-auto">
          <div className="reveal-fade-up reveal-d1 text-center mb-8">
            <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
              {props.title || "Get in Touch"}
            </h2>
            {props.subtitle ? (
              <p className="text-text-2 text-sm">{props.subtitle}</p>
            ) : null}
          </div>
          <form
            className="reveal-fade-up reveal-d2 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <div className="grid grid-cols-1 @sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-[11.5px] text-text-2 mb-1.5 font-medium">
                  Name
                </span>
                <input
                  type="text"
                  placeholder="Your name"
                  className="w-full px-3 py-2.5 rounded-lg border border-border-default bg-bg-2 text-text-0"
                  required
                />
              </label>
              <label className="block">
                <span className="block text-[11.5px] text-text-2 mb-1.5 font-medium">
                  Email
                </span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full px-3 py-2.5 rounded-lg border border-border-default bg-bg-2 text-text-0"
                  required
                />
              </label>
            </div>
            <label className="block">
              <span className="block text-[11.5px] text-text-2 mb-1.5 font-medium">
                Message
              </span>
              <textarea
                placeholder="How can we help?"
                className="w-full px-3 py-2.5 rounded-lg border border-border-default bg-bg-2 text-text-0"
                required
                rows={4}
              />
            </label>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-green text-black text-sm font-semibold"
            >
              Send Message
            </button>
            {submitted ? (
              <p
                role="status"
                aria-live="polite"
                className="text-sm text-green"
              >
                Message sent! We'll be in touch soon.
              </p>
            ) : null}
          </form>
        </div>
      </section>
    </div>
  );
}
export default Contact;
