// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Container(props) {
  return (
    <section
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        width: "100%",
        padding: `${Number(props.padding) || 48}px 24px`,
        background: props.background || "transparent",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth:
            props.maxWidth === "narrow"
              ? "720px"
              : props.maxWidth === "full"
              ? "100%"
              : "1120px",
          margin: "0 auto",
        }}
      >
        <>{props.children}</>
      </div>
    </section>
  );
}

export default Container;
