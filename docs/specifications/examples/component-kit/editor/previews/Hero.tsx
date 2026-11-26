import type { ComponentManifest } from "@designos/core";

/** Editor host adapter only; canonical source is src/components/Hero.lite.tsx. */
export function HeroPreview({
  manifest,
  props,
}: {
  manifest: ComponentManifest;
  props: { title?: string; description?: string };
}) {
  return (
    <section data-designos-type={manifest.type}>
      <h1>{props.title ?? "Build something great"}</h1>
      {props.description ? <p>{props.description}</p> : null}
    </section>
  );
}
