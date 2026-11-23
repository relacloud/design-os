// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.
import * as React from "react";

function Navbar(props) {
  return (
    <div
      data-openpage-block-wrapper="true"
      className="scroll-revealed"
      style={{
        display: "contents",
      }}
    >
      <section className="px-6 @md:px-10 py-3">
        <nav className="flex items-center justify-between max-w-6xl mx-auto">
          <a href="/" className="font-semibold tracking-tight text-text-0">
            {props.logo || "Brand"}
          </a>
          <div className="hidden @lg:flex items-center gap-7">
            {props.links?.map((link, index) => (
              <a
                className="text-sm text-text-2 hover:text-text-0 transition-colors"
                key={`${link}-${index}`}
                href={link === "Home" ? "/" : `/${link.toLowerCase()}`}
              >
                {link}
              </a>
            ))}
          </div>
          {props.ctaText ? (
            <a
              href="/pricing"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-green text-black text-sm font-semibold hover:bg-green-dim transition-colors"
            >
              {props.ctaText}
            </a>
          ) : null}
        </nav>
      </section>
    </div>
  );
}

export default Navbar;
