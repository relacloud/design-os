// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
"use client";
import * as React from "react";
import { useState } from "react";

function Faq(props) {
  const [openIndex, setOpenIndex] = useState(() => 0);

  function toggle(index = 0) {
    setOpenIndex(openIndex === index ? -1 : index);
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
        <div className="reveal-fade-up reveal-d1 text-center mb-10">
          <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
            {props.title || "Frequently Asked Questions"}
          </h2>
          {props.subtitle ? (
            <p className="text-text-2 text-sm max-w-lg mx-auto">
              {props.subtitle}
            </p>
          ) : null}
        </div>
        <div className="max-w-2xl mx-auto">
          {props.items?.map((item, index) => (
            <div
              className="border-b border-border-subtle"
              key={item.id || item.key || item.question || `faq-${index}`}
            >
              <button
                type="button"
                className="w-full flex items-center justify-between py-4 text-left"
                aria-expanded={openIndex === index}
                onClick={(event) => toggle(index)}
              >
                <span className="text-[13.5px] font-medium">
                  {item.question || "Question"}
                </span>
                <span aria-hidden="true" className="text-text-3">
                  {openIndex === index ? <>−</> : <>+</>}
                </span>
              </button>
              {openIndex === index ? (
                <div className="pb-4">
                  <p className="text-[12.5px] text-text-2 leading-relaxed">
                    {item.answer || ""}
                  </p>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Faq;
