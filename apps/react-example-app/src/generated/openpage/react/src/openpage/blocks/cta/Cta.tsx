// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Cta(props) {
  return (
    <div
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        display: "contents",
      }}
    >
      {props.variant === "split" ? (
        <section className="px-6 @md:px-10 py-12 @md:py-16">
          <div className="reveal-scale reveal-d1 flex flex-col @lg:flex-row items-center justify-between gap-6 p-8 rounded-xl bg-bg-2 border border-border-default relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-green/5 to-transparent pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-xl @md:text-2xl font-bold tracking-tight mb-1">
                {props.headline}
              </h2>
              {props.subheadline ? (
                <p className="text-text-2 text-sm">{props.subheadline}</p>
              ) : null}
            </div>
            <button className="relative z-10 px-6 py-3 rounded-lg bg-green text-black text-sm font-semibold hover:bg-green-dim transition-all shrink-0 flex items-center gap-2">
              {props.buttonText}
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="px-6 @md:px-10 py-16 @md:py-20 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-green/6 via-green/3 to-transparent pointer-events-none" />
            <div className="relative z-10">
              <h2 className="reveal-fade-up reveal-d1 text-2xl @md:text-3xl font-bold tracking-tight mb-3">
                {props.headline}
              </h2>
              {props.subheadline ? (
                <p className="reveal-fade-up reveal-d2 text-text-2 text-sm mb-6 max-w-md mx-auto">
                  {props.subheadline}
                </p>
              ) : null}
              <div className="reveal-fade-up reveal-d3">
                <button className="px-8 py-3 rounded-lg bg-green text-black text-sm font-semibold hover:bg-green-dim transition-all hover:accent-glow-xl inline-flex items-center gap-2">
                  {props.buttonText}
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Cta;
