// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useEditorAppearance } from "./useEditorAppearance";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("useEditorAppearance", () => {
  it("defaults to dark and toggles/persists the editor-only preference", () => {
    const { result } = renderHook(() => useEditorAppearance());
    expect(result.current.appearance).toBe("dark");

    act(() => result.current.toggleAppearance());
    expect(result.current.appearance).toBe("light");
    expect(localStorage.getItem("designos:editor-appearance:v1")).toBe("light");

    act(() => result.current.toggleAppearance());
    expect(result.current.appearance).toBe("dark");
    expect(localStorage.getItem("designos:editor-appearance:v1")).toBe("dark");
  });

  it("restores the last editor appearance on remount", () => {
    localStorage.setItem("designos:editor-appearance:v1", "light");
    const { result } = renderHook(() => useEditorAppearance());
    expect(result.current.appearance).toBe("light");
  });
});
