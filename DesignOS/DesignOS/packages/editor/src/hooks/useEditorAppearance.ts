import { useCallback, useEffect, useState } from "react";
import type { EditorAppearance } from "../types/editor-appearance";

const STORAGE_KEY = "designos:editor-appearance:v1";

function readAppearance(): EditorAppearance {
  if (typeof window === "undefined") return "dark";
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function useEditorAppearance() {
  const [appearance, setAppearance] = useState<EditorAppearance>(readAppearance);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, appearance);
    } catch {
      // Appearance remains usable for this editor session when storage is unavailable.
    }
  }, [appearance]);

  const toggleAppearance = useCallback(() => {
    setAppearance((current) => current === "dark" ? "light" : "dark");
  }, []);

  return { appearance, toggleAppearance };
}
