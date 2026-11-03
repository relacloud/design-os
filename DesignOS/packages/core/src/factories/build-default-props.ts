import { ComponentManifest }
from "../types/component";

export function buildDefaultProps(
  manifest: ComponentManifest
): Record<
  string,
  unknown
> {

  const props: Record<
    string,
    unknown
  > = {};

  for (
    const field of
    manifest.fields
  ) {

    if (
      field.defaultValue !==
      undefined
    ) {

      props[field.name] =
        field.defaultValue;

      continue;
    }

    switch (
      field.type
    ) {

      case "text":
      case "textarea":
      case "color":
      case "image":
      case "richText":

        props[field.name] =
          "";

        break;

      case "number":

        props[field.name] =
          0;

        break;

      case "boolean":

        props[field.name] =
          false;

        break;

      case "select":
      case "radio":

        props[field.name] =
          field.options?.[0]
            ?.value ?? "";

        break;

      case "checkbox":

        props[field.name] =
          [];

        break;

      case "object":

        props[field.name] =
          {};

        break;

      case "array":

        props[field.name] =
          [];

        break;

      case "slot":

        props[field.name] =
          [];

        break;

      case "custom":

        props[field.name] =
          null;

        break;
    }
  }

  return props;
}