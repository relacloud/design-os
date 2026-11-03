import {
  useEffect
} from "react";

import {
  useEditorStore
} from "../store/editor-store";

import {
  savePage
} from "../utils/storage";

export function useAutosave() {

  const page =
    useEditorStore(
      state => state.page
    );

  useEffect(() => {

    savePage(page);

  }, [page]);
}