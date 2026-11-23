import { ComponentManifest } from "../types/component";
import { validateComponentManifest } from "../validation/validate-component";

export class ComponentRegistry {
  private readonly manifests =
    new Map<
      string,
      ComponentManifest
    >();

  register(
    manifest: ComponentManifest
  ): void {
    const validation =
      validateComponentManifest(
        manifest
      );

    if (!validation.valid) {
      throw new Error(
        validation.issues
          .map(i => i.message)
          .join(", ")
      );
    }

    if (
      this.manifests.has(
        manifest.type
      )
    ) {
      throw new Error(
        `Component already registered: ${manifest.type}`
      );
    }

    this.manifests.set(
      manifest.type,
      manifest
    );
  }

  unregister(
    type: string
  ): void {
    this.manifests.delete(type);
  }

  get(
    type: string
  ): ComponentManifest | undefined {
    return this.manifests.get(type);
  }

  getAll(): ComponentManifest[] {
    return [
      ...this.manifests.values()
    ];
  }

  has(
    type: string
  ): boolean {
    return this.manifests.has(type);
  }

  clear(): void {
    this.manifests.clear();
  }
  getOrThrow(
    type: string
  ): ComponentManifest {

    const manifest =
      this.manifests.get(type);

    if (!manifest) {
      throw new Error(
        `Component not registered: ${type}`
      );
    }

    return manifest;
  }
  types(): string[] {

    return [
      ...this.manifests.keys()
    ];
  }
  count(): number {
    return this.manifests.size;
  }
}