// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Divider(props) {
  return (
    <div
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        display: "contents",
      }}
    >
      {props.variant === "space" ? (
        <div
          style={{
            height: `${Number(props.height) || 60}px`,
          }}
        />
      ) : props.variant === "dots" ? (
        <div
          className="flex items-center justify-center gap-2 py-8"
          style={{
            minHeight: `${Number(props.height) || 60}px`,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-text-3" />
          <span className="w-1.5 h-1.5 rounded-full bg-text-3" />
          <span className="w-1.5 h-1.5 rounded-full bg-text-3" />
        </div>
      ) : (
        <div
          className="flex items-center justify-center"
          style={{
            minHeight: `${Number(props.height) || 60}px`,
          }}
        >
          <div
            className={`${
              props.width === "narrow"
                ? "max-w-32"
                : props.width === "centered"
                ? "max-w-xs"
                : "w-full"
            } mx-auto border-t border-border-default`}
          />
        </div>
      )}
    </div>
  );
}

export default Divider;
