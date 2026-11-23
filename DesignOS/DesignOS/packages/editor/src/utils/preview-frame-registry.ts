type PreviewFrameListener = (document: Document, active: boolean) => void;

const previewDocuments = new Set<Document>();
const listeners = new Set<PreviewFrameListener>();

export function registerPreviewFrameDocument(document: Document): () => void {
  if (previewDocuments.has(document)) return () => undefined;
  previewDocuments.add(document);
  listeners.forEach((listener) => listener(document, true));

  return () => {
    if (!previewDocuments.delete(document)) return;
    listeners.forEach((listener) => listener(document, false));
  };
}

export function subscribeToPreviewFrameDocuments(listener: PreviewFrameListener): () => void {
  listeners.add(listener);
  previewDocuments.forEach((document) => listener(document, true));
  return () => listeners.delete(listener);
}
