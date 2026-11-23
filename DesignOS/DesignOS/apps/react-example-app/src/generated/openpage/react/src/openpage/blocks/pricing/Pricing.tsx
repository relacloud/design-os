// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Pricing(props) {
  return (
    <div
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        display: "contents",
      }}
    >
      {props.variant === "comparison" ? (
        <section className="px-6 @md:px-10 py-16 @md:py-20">
          <div className="reveal-fade-up reveal-d1 text-center mb-10">
            <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
              {props.title || "Pricing"}
            </h2>
            {props.subtitle ? (
              <p className="text-text-2 text-sm max-w-lg mx-auto">
                {props.subtitle}
              </p>
            ) : null}
          </div>
          <div className="max-w-3xl mx-auto overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-border-default">
                  <th className="py-3 px-3 text-text-3 font-medium">Feature</th>
                  {props.tiers?.map((tier, index) => (
                    <th
                      key={tier.id || tier.key || tier.name || `tier-${index}`}
                      className={`py-3 px-3 text-center font-semibold ${
                        tier.featured ? "text-green" : "text-text-0"
                      }`}
                    >
                      {tier.name}
                      <div className="text-lg font-bold mt-0.5">
                        {tier.price}
                        <span className="text-xs font-normal text-text-3">
                          {tier.period}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {props.tiers?.map((sourceTier, sourceIndex) =>
                  sourceTier.features?.map((feature, featureIndex) => (
                    <tr
                      className="border-b border-border-subtle"
                      key={`${sourceTier.name || sourceIndex}-${
                        feature || featureIndex
                      }`}
                    >
                      <td className="py-2.5 px-3 text-text-1">{feature}</td>
                      {props.tiers?.map((tier, tierIndex) => (
                        <td
                          className="py-2.5 px-3 text-center"
                          key={`${
                            tier.id ||
                            tier.key ||
                            tier.name ||
                            `tier-${tierIndex}`
                          }-${feature || featureIndex}`}
                        >
                          {tier.features?.includes(feature) ? (
                            <span aria-label="Included" className="text-green">
                              ✓
                            </span>
                          ) : (
                            <span
                              aria-label="Not included"
                              className="text-text-3"
                            >
                              -
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <>
          <section className="px-6 @md:px-10 py-16 @md:py-20">
            <div className="reveal-fade-up reveal-d1 text-center mb-10">
              <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
                {props.title || "Pricing"}
              </h2>
              {props.subtitle ? (
                <p className="text-text-2 text-sm max-w-lg mx-auto">
                  {props.subtitle}
                </p>
              ) : null}
            </div>
            <div className="grid grid-cols-1 @2xl:grid-cols-3 gap-4 max-w-4xl mx-auto">
              {props.tiers?.map((tier, index) => (
                <article
                  key={tier.id || tier.key || tier.name || `tier-${index}`}
                  className={`relative rounded-xl p-6 flex flex-col ${
                    tier.featured
                      ? "bg-bg-2 border-2 border-green"
                      : "bg-bg-2 border border-border-default"
                  }`}
                >
                  {tier.featured ? (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-green text-black text-[10px] font-bold uppercase">
                      Recommended
                    </div>
                  ) : null}
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold mb-1">{tier.name}</h3>
                    {tier.description ? (
                      <p className="text-[11px] text-text-3">
                        {tier.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="mb-4">
                    <span className="text-3xl font-bold tracking-tight">
                      {tier.price}
                    </span>
                    {tier.period ? (
                      <span className="text-text-3 text-sm">{tier.period}</span>
                    ) : null}
                  </div>
                  <ul className="space-y-2 mb-6 flex-1">
                    {tier.features?.map((feature, featureIndex) => (
                      <li
                        className="flex items-start gap-2 text-[12.5px] text-text-1"
                        key={feature || `feature-${index}-${featureIndex}`}
                      >
                        <span aria-hidden="true" className="text-green">
                          ✓
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className={`w-full py-2.5 rounded-lg text-sm font-semibold ${
                      tier.featured
                        ? "bg-green text-black"
                        : "bg-bg-3 text-text-0 border border-border-default"
                    }`}
                  >
                    {tier.cta || "Choose plan"}
                  </button>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Pricing;
