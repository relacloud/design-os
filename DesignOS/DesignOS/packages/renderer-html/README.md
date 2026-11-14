# @designos/renderer-html

Deterministic HTML artifact serializer for DesignOS `PageDocument`. Call `renderHtmlPage(data, { components })`, where each authored component maps to a tag name or `{ tag, textProp }` definition. An explicit map makes the output independent of framework compiler packages.

The serializer escapes text and attributes, omits event-handler props and dangerous URL schemes, and maps named slot children to the HTML `slot` attribute. Missing component mappings become a `div` marked with `data-designos-missing`. The optional core registry applies the shared legacy single-slot projection rule.
