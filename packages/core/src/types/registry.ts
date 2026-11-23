import { ComponentManifest } from "./component";

export interface ComponentRegistryContract {
  register(
    manifest: ComponentManifest
  ): void;

  unregister(
    type: string
  ): void;

  get(
    type: string
  ): ComponentManifest | undefined;

  getAll(): ComponentManifest[];

  has(type: string): boolean;
}