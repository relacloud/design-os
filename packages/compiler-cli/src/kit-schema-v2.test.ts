import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { describe, expect, it } from "vitest";
import designExample from "../../../docs/specifications/examples/component-kit-v2/designos.design.json";
import kitExample from "../../../docs/specifications/examples/component-kit-v2/designos.kit.json";
import designSchema from "../../../schemas/designos.design.schema.json";
import kitSchema from "../../../schemas/designos.kit.schema.v2.json";

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateKit = ajv.compile(kitSchema);
const validateDesign = ajv.compile(designSchema);

describe("version-2 component kit schemas", () => {
  it("compiles both schemas and accepts the documented examples", () => {
    expect(validateKit(kitExample)).toBe(true);
    expect(validateDesign(designExample)).toBe(true);
  });

  it("requires the v2 kit to reference a design manifest", () => {
    const kitWithoutDesign = JSON.parse(JSON.stringify(kitExample)) as Record<string, unknown>;
    delete kitWithoutDesign.design;

    expect(validateKit(kitWithoutDesign)).toBe(false);
  });

  it("rejects unsafe or unsupported design-token values at schema level", () => {
    const invalidDesign = JSON.parse(JSON.stringify(designExample)) as {
      tokens: Array<Record<string, unknown>>;
    };
    invalidDesign.tokens[0].default = "url(javascript:alert(1))";

    expect(validateDesign(invalidDesign)).toBe(false);
  });
});
