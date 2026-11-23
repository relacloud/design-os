export interface EditorPreviewOptions {
  /** Render page content in an isolated same-origin iframe. Defaults to "iframe". */
  mode?: "iframe" | "inline";
  /** Mirror host style/link tags and html/body attributes into the preview frame. Defaults to true. */
  syncHostStyles?: boolean;
  /** Stylesheet URLs to load only inside the preview iframe. */
  stylesheets?: string[];
}
