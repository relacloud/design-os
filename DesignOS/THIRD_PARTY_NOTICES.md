# Third-party notices

This notice summarizes third-party software and implementation references recorded for DesignOS. The project records describe a mix of package/API use and adapted implementation patterns; they do not imply that the upstream projects were copied wholesale.

| Project | Source and audited revision (as recorded in this snapshot) | License | Relationship recorded for DesignOS |
|---|---|---|---|
| Mitosis | [BuilderIO/mitosis](https://github.com/BuilderIO/mitosis), `2de76e9` | MIT | Used through its public parser and framework generator APIs for shared-component compilation and page export. The audit says Mitosis internals were not copied into the compiler package. |
| Puck | [puckeditor/puck](https://github.com/puckeditor/puck), `d14401c` | MIT | Its persisted-data shape is supported by an adapter; project notes also describe adapting field-definition, reducer-action, and history patterns to DesignOS's framework-neutral page model. |
| OpenPage | [buildingopen/openpage](https://github.com/buildingopen/openpage), `9818eb4` | MIT | Project notes describe adapting layer-tree, canvas-selection, and related editor interaction patterns. They distinguish those behaviors from copying OpenPage's application shell or React/Tailwind UI wholesale. |

The revisions above are transcribed from the project's audit records; this notice does not independently verify their historical accuracy or the line-by-line provenance of every implementation.

## License and attribution

The corresponding upstream license texts are retained in `third_party_licenses/mitosis/LICENSE`, `third_party_licenses/puck/LICENSE`, and `third_party_licenses/openpage/LICENSE`. Preserve the applicable upstream copyright and MIT license notice when redistributing substantially copied source. Keep attribution attached to copied files or in a colocated notice where required. This document is a provenance summary, not legal advice and not a substitute for reviewing the actual source and license obligations.
