// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
"use client";
import * as React from "react";
import { useState } from "react";

function Testimonials(props) {
  const [activeIndex, setActiveIndex] = useState(() => 0);

  function previous() {
    const length = (props.items || []).length;
    setActiveIndex(length === 0 ? 0 : (activeIndex - 1 + length) % length);
  }

  function next() {
    const length = (props.items || []).length;
    setActiveIndex(length === 0 ? 0 : (activeIndex + 1) % length);
  }

  function select(index = 0) {
    setActiveIndex(index);
  }

  return (
    <div
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        display: "contents",
      }}
    >
      {props.variant === "carousel" ? (
        <section className="px-6 @md:px-10 py-16 @md:py-20">
          <div className="reveal-fade-up reveal-d1 text-center mb-10">
            <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
              {props.title || "What people say"}
            </h2>
            {props.subtitle ? (
              <p className="text-text-2 text-sm max-w-lg mx-auto">
                {props.subtitle}
              </p>
            ) : null}
          </div>
          {(props.items || []).length > 0 ? (
            <div className="max-w-2xl mx-auto text-center">
              <p className="text-lg text-text-0 leading-relaxed mb-4 italic">
                &quot;{props.items?.[activeIndex]?.quote || ""}&quot;
              </p>
              <span
                aria-label={`${
                  props.items?.[activeIndex]?.rating || 0
                } out of 5 stars`}
              >
                {props.items?.[activeIndex]?.rating || 0}/5
              </span>
              <p className="text-sm font-semibold mt-4">
                {props.items?.[activeIndex]?.name || "Customer"}
              </p>
              <p className="text-[11px] text-text-3">
                {props.items?.[activeIndex]?.role || ""}
              </p>
              <div className="flex items-center justify-center gap-4 mt-6">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={(event) => previous()}
                >
                  Previous
                </button>
                {props.items?.map((item, index) => (
                  <button
                    type="button"
                    key={
                      item.id ||
                      item.key ||
                      item.name ||
                      item.quote ||
                      `testimonial-control-${index}`
                    }
                    aria-label={`Show testimonial ${index + 1}`}
                    onClick={(event) => select(index)}
                  >
                    {index === activeIndex ? <>●</> : <>○</>}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={(event) => next()}
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </section>
      ) : props.variant === "spotlight" ? (
        <section className="px-6 @md:px-10 py-16 @md:py-24">
          {(props.items || []).length > 0 ? (
            <div className="max-w-2xl mx-auto text-center">
              <p className="text-xl @md:text-2xl text-text-0 leading-relaxed mb-8 italic">
                &quot;{props.items?.[0]?.quote || ""}&quot;
              </p>
              <span
                aria-label={`${props.items?.[0]?.rating || 0} out of 5 stars`}
              >
                {props.items?.[0]?.rating || 0}/5
              </span>
              <div className="flex items-center justify-center gap-3 mt-6">
                <div className="w-12 h-12 rounded-full bg-bg-4 flex items-center justify-center text-sm font-semibold">
                  <span aria-hidden="true">
                    {(props.items?.[0]?.name || "Customer").charAt(0)}
                  </span>
                </div>
                <div className="text-left">
                  <div className="text-sm font-semibold">
                    {props.items?.[0]?.name || "Customer"}
                  </div>
                  <div className="text-[12px] text-text-3">
                    {props.items?.[0]?.role || ""}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      ) : (
        <>
          <section className="px-6 @md:px-10 py-16 @md:py-20">
            <div className="reveal-fade-up reveal-d1 text-center mb-10">
              <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
                {props.title || "What people say"}
              </h2>
              {props.subtitle ? (
                <p className="text-text-2 text-sm max-w-lg mx-auto">
                  {props.subtitle}
                </p>
              ) : null}
            </div>
            <div className="grid grid-cols-1 @2xl:grid-cols-3 gap-4">
              {props.items?.map((item, index) => (
                <article
                  className="bg-bg-2 border border-border-default rounded-xl p-5"
                  key={
                    item.id ||
                    item.key ||
                    item.name ||
                    item.quote ||
                    `testimonial-${index}`
                  }
                >
                  <p className="text-[13px] text-text-1 leading-relaxed mb-4 italic">
                    &quot;{item.quote || ""}&quot;
                  </p>
                  <span aria-label={`${item.rating || 0} out of 5 stars`}>
                    {item.rating || 0}/5
                  </span>
                  <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border-subtle">
                    {item.avatar ? (
                      <img
                        className="w-9 h-9 rounded-full object-cover"
                        src={item.avatar}
                        alt={item.name || "Customer"}
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-bg-4 flex items-center justify-center text-[11px] font-semibold">
                        <span aria-hidden="true">
                          {(item.name || "Customer").charAt(0)}
                        </span>
                      </div>
                    )}
                    <div>
                      <div className="text-[12.5px] font-semibold">
                        {item.name || "Customer"}
                      </div>
                      <div className="text-[11px] text-text-3">
                        {item.role || ""}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Testimonials;
