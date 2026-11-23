// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Content(props) {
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
            {props.title || props.headline || "Content"}
          </h2>
          {props.subtitle ? (
            <p className="text-text-2 text-sm max-w-lg mx-auto">
              {props.subtitle}
            </p>
          ) : null}
        </div>
        <div
          className={
            props.variant === "columns"
              ? "grid grid-cols-1 @lg:grid-cols-2 gap-8"
              : props.variant === "highlight"
              ? "border-l-2 border-green pl-6 bg-green-glow2 py-6 px-4"
              : "max-w-3xl mx-auto"
          }
        >
          {(props.body || "")
            .split(String.fromCharCode(10))
            ?.map((line, index) =>
              line.startsWith("### ") ? (
                <h3
                  className="text-lg font-semibold font-display mb-2 mt-4"
                  key={`content-${index}`}
                >
                  {line.slice(4)}
                </h3>
              ) : line.startsWith("## ") ? (
                <h2
                  className="text-xl font-semibold font-display mb-3 mt-5"
                  key={`content-${index}`}
                >
                  {line.slice(3)}
                </h2>
              ) : line.startsWith("- ") || line.startsWith("* ") ? (
                <div
                  className="list-disc list-inside space-y-1 mb-4 text-text-1"
                  key={`content-${index}`}
                >
                  •{" "}
                  {line
                    .slice(2)
                    .split("**")
                    ?.map((part, partIndex) =>
                      partIndex % 2 === 1 ? (
                        <strong
                          className="font-semibold text-text-0"
                          key={`bold-${index}-${partIndex}`}
                        >
                          {part}
                        </strong>
                      ) : (
                        <span key={`part-${index}-${partIndex}`}>
                          {part.split("*")?.map((piece, pieceIndex) =>
                            pieceIndex % 2 === 1 ? (
                              <em
                                className="italic"
                                key={`italic-${index}-${partIndex}-${pieceIndex}`}
                              >
                                {piece}
                              </em>
                            ) : (
                              <span
                                key={`text-${index}-${partIndex}-${pieceIndex}`}
                              >
                                {piece}
                              </span>
                            )
                          )}
                        </span>
                      )
                    )}
                </div>
              ) : line.trim() ? (
                <p
                  className="text-text-1 leading-relaxed mb-3"
                  key={`content-${index}`}
                >
                  {line.split("**")?.map((part, partIndex) =>
                    partIndex % 2 === 1 ? (
                      <strong
                        className="font-semibold text-text-0"
                        key={`bold-${index}-${partIndex}`}
                      >
                        {part}
                      </strong>
                    ) : (
                      <span key={`part-${index}-${partIndex}`}>
                        {part.split("*")?.map((piece, pieceIndex) =>
                          pieceIndex % 2 === 1 ? (
                            <em
                              className="italic"
                              key={`italic-${index}-${partIndex}-${pieceIndex}`}
                            >
                              {piece}
                            </em>
                          ) : (
                            <span
                              key={`text-${index}-${partIndex}-${pieceIndex}`}
                            >
                              {piece}
                            </span>
                          )
                        )}
                      </span>
                    )
                  )}
                </p>
              ) : null
            )}
        </div>
      </section>
    </div>
  );
}

export default Content;
