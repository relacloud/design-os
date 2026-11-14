// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Image(props) {
  return (
    <div
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        display: "contents",
      }}
    >
      {props.variant === "side-by-side" ? (
        <div className="px-6 py-12 @lg:px-16 @lg:py-16">
          <div className="grid grid-cols-1 @lg:grid-cols-2 gap-8 @lg:gap-12 items-center">
            <div className={props.imageSide === "right" ? "@lg:order-2" : ""}>
              {props.src ? (
                <img
                  className="w-full h-full object-cover rounded-lg"
                  src={props.src}
                  alt={props.alt || ""}
                />
              ) : (
                <div className="bg-gradient-to-br from-bg-3 to-bg-4 flex items-center justify-center w-full h-64 @lg:h-80 rounded-lg">
                  <span aria-hidden="true" className="text-text-3 text-2xl">
                    ▧
                  </span>
                </div>
              )}
            </div>
            <div className={props.imageSide === "right" ? "@lg:order-1" : ""}>
              {props.title ? (
                <h2 className="text-2xl font-display font-semibold mb-3">
                  {props.title}
                </h2>
              ) : null}
              {props.subtitle ? (
                <p className="text-text-1 leading-relaxed">{props.subtitle}</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : props.variant === "grid" ? (
        <div className="px-6 py-12 @lg:px-16 @lg:py-16">
          {props.title ? (
            <h2 className="text-2xl font-display font-semibold mb-6 text-center">
              {props.title}
            </h2>
          ) : null}
          <div className="grid grid-cols-2 @lg:grid-cols-4 gap-3">
            {props.images?.slice(0, 4)?.map((item, index) => (
              <div
                key={item.src || item.alt || `image-${index}`}
                className={`aspect-square rounded-lg overflow-hidden reveal-scale reveal-d${Math.min(
                  index + 2,
                  8
                )}`}
              >
                {item.src ? (
                  <img
                    className="w-full h-full object-cover"
                    src={item.src}
                    alt={item.alt || ""}
                  />
                ) : (
                  <div className="bg-gradient-to-br from-bg-3 to-bg-4 flex items-center justify-center w-full h-full">
                    <span aria-hidden="true" className="text-text-3 text-2xl">
                      ▧
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="reveal-scale reveal-d1 relative">
            {props.src ? (
              <img
                className="w-full h-64 @lg:h-96 object-cover"
                src={props.src}
                alt={props.alt || ""}
              />
            ) : (
              <div className="bg-gradient-to-br from-bg-3 to-bg-4 flex items-center justify-center w-full h-64 @lg:h-96">
                <span aria-hidden="true" className="text-text-3 text-2xl">
                  ▧
                </span>
              </div>
            )}
            {props.title || props.subtitle ? (
              <div className="absolute inset-0 bg-gradient-to-t from-bg-0/80 to-transparent flex flex-col justify-end p-6 @lg:p-12">
                {props.title ? (
                  <h2 className="text-2xl @lg:text-3xl font-display font-bold mb-2">
                    {props.title}
                  </h2>
                ) : null}
                {props.subtitle ? (
                  <p className="text-text-1 text-sm @lg:text-base max-w-lg">
                    {props.subtitle}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}

export default Image;
