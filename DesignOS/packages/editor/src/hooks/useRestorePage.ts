import {
  useEffect
} from "react";

import {
  useEditorStore
} from "../store/editor-store";

import {
  loadPage
} from "../utils/storage";

export function useRestorePage() {

  const setPage =
    useEditorStore(
      state => state.setPage
    );

  useEffect(() => {

    const page =
      loadPage();

    if (page) {
      setPage(page);
    }

  }, [setPage]);
}