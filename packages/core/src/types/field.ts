export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"

  | "select"
  | "radio"
  | "checkbox"

  | "color"
  | "image"

  | "object"
  | "array"
  | "slot"

  | "richText"

  | "custom";

export interface SelectOption {
  label: string;
  value: string | number | boolean;
}

export interface BaseFieldDefinition {
  name: string;

  label: string;

  type: FieldType;

  required?: boolean;

  visible?: boolean;

  defaultValue?: unknown;

  placeholder?: string;

  description?: string;

  group?: string;

  metadata?: Record<
    string,
    unknown
  >;
}

export interface TextFieldDefinition
  extends BaseFieldDefinition {
  type: "text";
}

export interface TextareaFieldDefinition
  extends BaseFieldDefinition {
  type: "textarea";
}

export interface NumberFieldDefinition
  extends BaseFieldDefinition {
  type: "number";

  min?: number;

  max?: number;

  step?: number;
}

export interface BooleanFieldDefinition
  extends BaseFieldDefinition {
  type: "boolean";
}

export interface SelectFieldDefinition
  extends BaseFieldDefinition {
  type: "select";

  options: SelectOption[];
}

export interface RadioFieldDefinition
  extends BaseFieldDefinition {
  type: "radio";

  options: SelectOption[];
}

export interface CheckboxFieldDefinition
  extends BaseFieldDefinition {
  type: "checkbox";

  options: SelectOption[];
}

export interface ColorFieldDefinition
  extends BaseFieldDefinition {
  type: "color";
}

export interface ImageFieldDefinition
  extends BaseFieldDefinition {
  type: "image";
}

export interface RichTextFieldDefinition
  extends BaseFieldDefinition {
  type: "richText";
}

export interface CustomFieldDefinition
  extends BaseFieldDefinition {
  type: "custom";

  component: string;
}

export interface ObjectFieldDefinition
  extends BaseFieldDefinition {
  type: "object";

  fields: FieldDefinition[];
}

export interface ArrayFieldDefinition
  extends BaseFieldDefinition {

  type: "array";

  item: FieldDefinition;

  minItems?: number;

  maxItems?: number;

  defaultItem?:
    unknown;
}

export interface SlotFieldDefinition
  extends BaseFieldDefinition {
  type: "slot";

  allowedComponents?: string[];
}

export type FieldDefinition =
  | TextFieldDefinition
  | TextareaFieldDefinition
  | NumberFieldDefinition
  | BooleanFieldDefinition
  | SelectFieldDefinition
  | RadioFieldDefinition
  | CheckboxFieldDefinition
  | ColorFieldDefinition
  | ImageFieldDefinition
  | RichTextFieldDefinition
  | CustomFieldDefinition
  | ObjectFieldDefinition
  | ArrayFieldDefinition
  | SlotFieldDefinition;