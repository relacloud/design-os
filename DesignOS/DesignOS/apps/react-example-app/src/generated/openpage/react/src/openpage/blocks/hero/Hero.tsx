// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Hero(props) {
  return (
    <div
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        display: "contents",
      }}
    >
      {(props.variant || "centered") === "split" ? (
        <section className="px-6 @md:px-10 py-16 @md:py-24 flex flex-col @2xl:flex-row items-center gap-10">
          <div className="flex-1">
            {props.badge ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green/10 border border-green/20 text-green text-[11px] font-medium mb-4">
                <span aria-hidden="true">✦</span>
                {props.badge}
              </div>
            ) : null}
            <h1 className="text-3xl @md:text-5xl font-bold tracking-tight leading-[1.1] mb-4">
              {props.headline}
            </h1>
            <p className="text-text-2 text-base leading-relaxed mb-6 max-w-lg">
              {props.subheadline}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="px-6 py-3 rounded-lg bg-green text-black text-sm font-semibold"
              >
                {props.primaryCta}
              </button>
              {props.secondaryCta ? (
                <button
                  type="button"
                  className="px-6 py-3 rounded-lg bg-bg-3 text-text-0 text-sm font-medium border border-border-default"
                >
                  {props.secondaryCta}
                </button>
              ) : null}
            </div>
          </div>
          <div className="flex-1 w-full">
            <div className="aspect-[4/3] rounded-xl bg-bg-2 border border-border-default overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-green/5 to-transparent" />
              <div className="absolute inset-6 border border-dashed border-border-default rounded-lg flex items-center justify-center text-text-3 text-sm">
                Preview
              </div>
            </div>
          </div>
        </section>
      ) : null}
      {(props.variant || "centered") === "gradient" ? (
        <section className="px-6 @md:px-10 py-20 @md:py-32 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-green/5 via-transparent to-transparent pointer-events-none" />
          <div className="relative z-10">
            {props.badge ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green/10 border border-green/20 text-green text-[11px] font-medium mb-6">
                <span aria-hidden="true">✦</span>
                {props.badge}
              </div>
            ) : null}
            <h1 className="text-4xl @md:text-5xl font-bold tracking-tight leading-[1.1] mb-4 max-w-3xl mx-auto">
              {props.headline}
            </h1>
            <p className="text-text-2 text-base @md:text-lg leading-relaxed max-w-xl mx-auto mb-8">
              {props.subheadline}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                className="px-6 py-3 rounded-lg bg-green text-black text-sm font-semibold"
              >
                {props.primaryCta}
              </button>
              {props.secondaryCta ? (
                <button
                  type="button"
                  className="px-6 py-3 rounded-lg bg-bg-3 text-text-0 text-sm font-medium border border-border-default"
                >
                  {props.secondaryCta}
                </button>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
      {(props.variant || "centered") === "minimal" ? (
        <section className="px-6 @md:px-10 py-24 @md:py-36 text-center">
          <h1 className="text-5xl @md:text-7xl font-bold tracking-tighter leading-[1.05] mb-6 max-w-4xl mx-auto">
            {props.headline}
          </h1>
          <p className="text-text-2 text-lg @md:text-xl leading-relaxed max-w-lg mx-auto mb-10">
            {props.subheadline}
          </p>
          <button
            type="button"
            className="px-8 py-4 rounded-lg bg-green text-black text-sm font-semibold"
          >
            {props.primaryCta}
          </button>
        </section>
      ) : null}
      {(props.variant || "centered") !== "split" &&
      (props.variant || "centered") !== "gradient" &&
      (props.variant || "centered") !== "minimal" ? (
        <section className="px-6 @md:px-10 py-20 @md:py-28 text-center">
          {props.badge ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green/10 border border-green/20 text-green text-[11px] font-medium mb-6">
              <span aria-hidden="true">✦</span>
              {props.badge}
            </div>
          ) : null}
          <h1 className="text-4xl @md:text-5xl font-bold tracking-tight leading-[1.1] mb-4 max-w-3xl mx-auto">
            {props.headline}
          </h1>
          <p className="text-text-2 text-base @md:text-lg leading-relaxed max-w-xl mx-auto mb-8">
            {props.subheadline}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              className="px-6 py-3 rounded-lg bg-green text-black text-sm font-semibold"
            >
              {props.primaryCta}
            </button>
            {props.secondaryCta ? (
              <button
                type="button"
                className="px-6 py-3 rounded-lg bg-bg-3 text-text-0 text-sm font-medium border border-border-default"
              >
                {props.secondaryCta}
              </button>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default Hero;
