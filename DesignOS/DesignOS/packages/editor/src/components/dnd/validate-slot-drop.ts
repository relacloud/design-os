import { findNode } from "@designos/core";
import type { ComponentRegistry, PageNode } from "@designos/core";

export interface SlotNodeLocation {
  parentId: string;
  slotName?: string;
}

export function getSlotDropError(
  root: PageNode,
  registry: ComponentRegistry,
  parentId: string,
  slotName: string,
  childType: string,
  source?: SlotNodeLocation,
): string | undefined {
  const parent = findNode(root, parentId)?.node;
  const slot = parent && registry.get(parent.type)?.slots?.find((item) => item.name === slotName);
  if (!parent) return "The drop target no longer exists.";
  if (!slot) return `Region '${slotName}' is not declared by '${parent.type}'.`;
  if (slot.allowedComponents && !slot.allowedComponents.includes(childType)) return `'${childType}' is not allowed in ${slot.label}.`;
  if (slot.disallowedComponents?.includes(childType)) return `'${childType}' is disallowed in ${slot.label}.`;

  const sameSlot = source?.parentId === parentId && source.slotName === slotName;
  const targetCount = (parent.slots?.[slotName] ?? []).length - (sameSlot ? 1 : 0);
  if (slot.maxChildren !== undefined && targetCount + 1 > slot.maxChildren) return `${slot.label} allows at most ${slot.maxChildren} child(ren).`;

  if (source?.slotName && !sameSlot) {
    const sourceParent = findNode(root, source.parentId)?.node;
    const sourceSlot = sourceParent && registry.get(sourceParent.type)?.slots?.find((item) => item.name === source.slotName);
    const sourceCount = sourceParent?.slots?.[source.slotName]?.length ?? 0;
    if (sourceSlot?.minChildren !== undefined && sourceCount - 1 < sourceSlot.minChildren) {
      return `${sourceSlot.label} requires at least ${sourceSlot.minChildren} child(ren).`;
    }
  }
  return undefined;
}

export function getSourceSlotRemovalError(root: PageNode, registry: ComponentRegistry, source: SlotNodeLocation): string | undefined {
  if (!source.slotName) return undefined;
  const parent = findNode(root, source.parentId)?.node;
  const slot = parent && registry.get(parent.type)?.slots?.find((item) => item.name === source.slotName);
  const count = parent?.slots?.[source.slotName]?.length ?? 0;
  return slot?.minChildren !== undefined && count - 1 < slot.minChildren
    ? `${slot.label} requires at least ${slot.minChildren} child(ren).`
    : undefined;
}
