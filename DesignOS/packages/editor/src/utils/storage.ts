import {
  PageDocument,
  validatePage
} from "@designos/core";

const STORAGE_KEY =
  "designos-page";

export function savePage(
  page: PageDocument
): void {

  try {

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(page)
    );

  } catch (
    error
  ) {

    console.error(
      "Failed to save page",
      error
    );

  }
}

export function loadPage():
  | PageDocument
  | null {

  try {

    const raw =
      localStorage.getItem(
        STORAGE_KEY
      );

    if (!raw) {
      return null;
    }

    const page =
      JSON.parse(
        raw
      ) as PageDocument;

    const validation =
      validatePage(
        page
      );

    if (
      !validation.valid
    ) {

      console.warn(
        "Stored page failed validation",
        validation.issues
      );

      clearPage();

      return null;

    }

    return page;

  } catch (
    error
  ) {

    console.error(
      "Failed to load page",
      error
    );

    clearPage();

    return null;

  }
}

export function clearPage():
  void {

  try {

    localStorage.removeItem(
      STORAGE_KEY
    );

  } catch (
    error
  ) {

    console.error(
      "Failed to clear page",
      error
    );

  }
}