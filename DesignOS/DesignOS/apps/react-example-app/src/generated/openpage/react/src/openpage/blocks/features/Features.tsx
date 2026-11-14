// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Features(props) {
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
            {props.title || props.headline || props.logo || "Features"}
          </h2>
          {props.subtitle ? (
            <p className="text-text-2 text-sm max-w-lg mx-auto">
              {props.subtitle}
            </p>
          ) : null}
        </div>
        <div
          className={
            props.variant === "list"
              ? "max-w-2xl mx-auto space-y-4"
              : props.variant === "bar"
              ? "flex flex-wrap justify-center gap-8"
              : props.variant === "comparison"
              ? "overflow-x-auto"
              : "grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-4"
          }
        >
          {props.items ? (
            <>
              {props.items?.map((item, i) => (
                <article
                  key={
                    item.id ||
                    item.key ||
                    item.name ||
                    item.title ||
                    item.description ||
                    `feature-${i}`
                  }
                  className={`reveal-fade-up reveal-d${Math.min(
                    i + 2,
                    8
                  )} bg-bg-2 border border-border-default rounded-xl p-5`}
                >
                  <h3 className="text-sm font-semibold mb-1">
                    {item.name ||
                      item.title ||
                      item.question ||
                      item.value ||
                      item.logo}
                  </h3>
                  <p className="text-[12.5px] text-text-2 leading-relaxed">
                    {item.description ||
                      item.answer ||
                      item.quote ||
                      item.role ||
                      item.label}
                  </p>
                  {item.src ? (
                    <img
                      className="w-full h-40 object-cover"
                      src={item.src}
                      alt={item.alt || ""}
                    />
                  ) : null}
                  {item.features ? (
                    <ul>
                      {item.features?.map((f, j) => (
                        <li key={f || `feature-${i}-item-${j}`}>✓ {f}</li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export default Features;
