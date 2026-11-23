import { ComponentType } from "react";

export type ComponentMap =
  Record<
    string,
    ComponentType<any>
  >;