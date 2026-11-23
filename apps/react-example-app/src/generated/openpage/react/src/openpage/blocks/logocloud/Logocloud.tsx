// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Logocloud(props) {
  return (
    <div
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        display: "contents",
      }}
    >
      <section
        className={
          props.variant === "minimal"
            ? "px-6 py-6"
            : props.variant === "split"
            ? "px-6 @md:px-10 py-16 @md:py-24 flex flex-col @2xl:flex-row gap-10"
            : "px-6 @md:px-10 py-16 @md:py-20"
        }
      >
        <div className="reveal-fade-up reveal-d1 text-center mb-10">
          <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
            {props.title || props.headline || props.logo || "Logo Cloud"}
          </h2>
          {props.subtitle ? (
            <p className="text-text-2 text-sm max-w-lg mx-auto">
              {props.subtitle}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap justify-center gap-8">
          {props.logos ? (
            <>
              {props.logos?.map((x, i) => (
                <span key={x || `logo-${i}`}>{x}</span>
              ))}
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export default Logocloud;
