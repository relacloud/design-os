import { useCallback, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { EditorAppearance } from "../types/editor-appearance";

const EDITOR_BASE_STYLES = `
:host {
  all: initial !important;
  --dos-bg-0: #09090b;
  --dos-bg-1: #0f0f12;
  --dos-bg-2: #18181b;
  --dos-bg-3: #1e1e23;
  --dos-bg-4: #27272a;
  --dos-border: #2a2a2f;
  --dos-border-hover: #3a3a3f;
  --dos-text-0: #fafafa;
  --dos-text-1: #a1a1aa;
  --dos-text-2: #71717a;
  --dos-green: #22c55e;
  --dos-green-glow: rgba(34, 197, 94, 0.12);
  display: block !important;
  width: 100% !important;
  min-height: 100vh !important;
  color: var(--dos-text-0) !important;
  background: var(--dos-bg-0) !important;
  color-scheme: dark;
  font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
  font-size: 14px !important;
  line-height: 1.45 !important;
  position: relative !important;
  overflow-x: clip !important;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
:host *, :host *::before, :host *::after { box-sizing: border-box; }
:host * { font-family: inherit; border-color: var(--dos-border) !important; }
:host header {
  position: relative; z-index: 2; min-height: 56px; height: 56px !important;
  padding: 0 16px !important; gap: 16px !important; color: var(--dos-text-0) !important;
  background: rgba(15, 15, 18, 0.96) !important; border-bottom: 1px solid var(--dos-border) !important;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.02);
}
:host header > strong { color: var(--dos-text-0); font-size: 14px; font-weight: 650; letter-spacing: -0.02em; white-space: nowrap; }
:host aside { color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; }
:host main { min-width: 0; color: var(--dos-text-0) !important; background: var(--dos-bg-0) !important; }
:host h3 { color: var(--dos-text-0) !important; font-size: 13px !important; font-weight: 650 !important; letter-spacing: 0.01em; }
:host h4 { color: var(--dos-text-0) !important; font-size: 12px; font-weight: 650; }
:host small, :host [data-muted="true"] { color: var(--dos-text-2) !important; }
:host label { color: var(--dos-text-1) !important; }
:host button {
  min-height: 30px; padding: 6px 10px !important; border: 1px solid var(--dos-border) !important;
  border-radius: 8px !important; color: var(--dos-text-1) !important; background: var(--dos-bg-2) !important;
  font-size: 12px !important; font-weight: 550; line-height: 1.2; cursor: pointer;
  transition: color 140ms ease, background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease;
}
:host button:hover:not(:disabled) { color: var(--dos-text-0) !important; background: var(--dos-bg-4) !important; border-color: var(--dos-border-hover) !important; }
:host button:active:not(:disabled) { transform: translateY(1px); }
:host button:disabled { cursor: not-allowed; opacity: 0.45; }
:host button[aria-pressed="true"] { color: #d9fbe5 !important; background: var(--dos-green-glow) !important; border-color: rgba(34, 197, 94, 0.42) !important; }
:host button.dos-primary-button { color: #06130a !important; background: var(--dos-green) !important; border-color: var(--dos-green) !important; font-weight: 700; }
:host button.dos-primary-button:hover:not(:disabled) { color: #041008 !important; background: #4ade80 !important; border-color: #4ade80 !important; box-shadow: 0 0 16px rgba(34, 197, 94, 0.16); }
:host button.dos-component-item { display: block; min-height: 0; padding: 11px 12px !important; color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; text-align: left !important; }
:host button.dos-component-item > div { font-size: 12px; font-weight: 600; }
:host button.dos-component-item > small { display: block; margin-top: 3px; font-size: 10px; }
:host .dos-layer-row { color: var(--dos-text-1); transition: background-color 140ms ease, color 140ms ease; }
:host .dos-layer-row:hover { background: var(--dos-bg-2) !important; }
:host .dos-layer-row.is-selected { color: #d9fbe5 !important; background: var(--dos-green-glow) !important; box-shadow: inset 2px 0 var(--dos-green); }
:host input:not([type="checkbox"]):not([type="radio"]):not([type="color"]), :host select, :host textarea {
  width: 100%; min-width: 0; padding: 8px 10px !important; color: var(--dos-text-0) !important;
  background: var(--dos-bg-0) !important; border: 1px solid var(--dos-border) !important;
  border-radius: 8px !important; font-size: 12px !important; line-height: 1.45;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.18);
}
:host input::placeholder, :host textarea::placeholder { color: var(--dos-text-2) !important; }
:host input:focus, :host select:focus, :host textarea:focus { outline: 2px solid rgba(34, 197, 94, 0.72) !important; outline-offset: 1px; border-color: var(--dos-green) !important; }
:host input[type="checkbox"], :host input[type="radio"] { accent-color: var(--dos-green); }
:host input[type="color"] { width: 40px; height: 32px; padding: 3px; border: 1px solid var(--dos-border) !important; border-radius: 8px; background: var(--dos-bg-0); }
:host a { color: var(--dos-green) !important; text-underline-offset: 3px; }
:host a:hover { color: #4ade80 !important; }
:host [role="alert"] { color: #fecaca !important; background: rgba(127, 29, 29, 0.28) !important; border-color: rgba(239, 68, 68, 0.32) !important; }
:host .dos-editor-layout { min-width: 0; }
:host .dos-sidebar { flex: 0 0 280px; min-width: 0; }
:host .dos-sidebar-tabs { flex: 0 0 auto; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-sidebar-tabs button { min-height: 42px; border: 0 !important; border-radius: 0 !important; background: transparent !important; }
:host .dos-sidebar-tabs button[aria-pressed="true"] { color: var(--dos-green) !important; background: rgba(34, 197, 94, 0.06) !important; box-shadow: inset 0 -2px var(--dos-green); }
:host .dos-sidebar-content { min-height: 0; }
:host .dos-inspector { flex: 0 0 320px; min-width: 0; }
:host .dos-toolbar-actions { min-width: 0; flex-wrap: wrap; align-items: center; }
:host .dos-toolbar { position: sticky; top: 0; z-index: 8; height: 58px !important; min-height: 58px !important; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 0 16px !important; color: var(--dos-text-0) !important; background: rgba(15, 15, 18, 0.94) !important; border-bottom: 1px solid var(--dos-border) !important; backdrop-filter: blur(16px); }
:host .dos-toolbar-brand { display: flex; align-items: center; gap: 9px; flex: 0 0 auto; }
:host .dos-toolbar-brand strong { color: var(--dos-text-0); font-size: 13px; font-weight: 700; letter-spacing: -0.02em; }
:host .dos-brand-mark { display: grid; width: 29px; height: 29px; place-items: center; color: #07130a; background: linear-gradient(145deg, #4ade80, #22c55e); border: 1px solid rgba(134, 239, 172, 0.45); border-radius: 9px; box-shadow: 0 4px 14px rgba(34, 197, 94, 0.16); }
:host .dos-toolbar-actions { display: flex; flex: 1 1 auto; justify-content: flex-end; gap: 8px; }
:host .dos-toolbar-group { display: inline-flex; align-items: center; gap: 3px; padding: 3px; border: 1px solid rgba(63, 63, 70, 0.72); border-radius: 10px; background: rgba(24, 24, 27, 0.86); }
:host .dos-toolbar-button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-width: 34px; height: 32px; padding: 0 9px !important; border-color: transparent !important; border-radius: 7px !important; color: var(--dos-text-1) !important; background: transparent !important; white-space: nowrap; }
:host .dos-toolbar-button:hover:not(:disabled) { color: var(--dos-text-0) !important; background: var(--dos-bg-3) !important; }
:host .dos-toolbar-button[aria-pressed="true"] { color: #d9fbe5 !important; background: rgba(34, 197, 94, 0.14) !important; border-color: rgba(34, 197, 94, 0.2) !important; }
:host .dos-toolbar-button svg, :host .dos-brand-mark svg { flex: 0 0 auto; }
:host .dos-toolbar-label { display: inline; }
:host .dos-viewport-group { gap: 1px; }
:host .dos-publish-wrap { display: flex; align-items: center; gap: 8px; min-width: 0; }
:host .dos-publish-button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 36px; padding: 0 13px !important; border-radius: 9px !important; white-space: nowrap; }
:host .dos-publish-feedback { max-width: 190px; overflow: hidden; color: var(--dos-text-2); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
:host .dos-publish-feedback.is-success { color: #86efac !important; }
:host .dos-publish-feedback.is-error { color: #fca5a5 !important; }
:host .dos-publish-link { font-size: 11px; white-space: nowrap; }
:host .dos-mobile-nav { display: none; }
:host .dos-editor-layout { display: flex; height: calc(100dvh - 58px); min-height: 360px; overflow: hidden; }
:host .dos-sidebar { width: 280px; height: 100%; display: flex; flex-direction: column; flex: 0 0 280px; min-width: 0; background: linear-gradient(180deg, #111114, #0f0f12) !important; border-right: 1px solid var(--dos-border) !important; }
:host .dos-sidebar-tabs { display: flex; flex: 0 0 auto; padding: 7px; gap: 4px; border-bottom: 1px solid var(--dos-border) !important; background: rgba(15, 15, 18, 0.74); }
:host .dos-sidebar-tabs button { display: flex; flex: 1; align-items: center; justify-content: center; gap: 7px; min-height: 36px; padding: 0 8px !important; border: 1px solid transparent !important; border-radius: 8px !important; color: var(--dos-text-2) !important; background: transparent !important; }
:host .dos-sidebar-tabs button[aria-selected="true"] { color: var(--dos-text-0) !important; background: var(--dos-bg-3) !important; border-color: var(--dos-border) !important; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.24); }
:host .dos-sidebar-content { flex: 1; overflow: auto; padding: 8px; }
:host .dos-component-header { padding: 12px !important; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-component-header h3 { margin: 0 0 10px !important; }
:host .dos-component-category { color: var(--dos-text-2) !important; font-size: 10px !important; letter-spacing: 0.09em; }
:host .dos-component-item { margin-bottom: 6px; border: 1px solid var(--dos-border) !important; border-radius: 9px !important; transition: background 140ms ease, border-color 140ms ease, transform 140ms ease; }
:host .dos-component-item:hover { transform: translateY(-1px); }
:host .dos-layer-row { border-color: var(--dos-border) !important; background: var(--dos-bg-1) !important; }
:host .dos-layer-row:not(.is-selected):hover { color: var(--dos-text-0) !important; background: var(--dos-bg-2) !important; }
:host .dos-layer-row > button { min-width: 28px; min-height: 28px; padding: 3px !important; }
:host .dos-inspector { display: flex; flex: 0 0 320px; flex-direction: column; min-width: 0; overflow: auto; background: linear-gradient(180deg, #111114, #0f0f12) !important; border-left: 1px solid var(--dos-border) !important; }
:host .dos-inspector-head { position: sticky; top: 0; z-index: 1; display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 14px 16px; background: rgba(15, 15, 18, 0.96); border-bottom: 1px solid var(--dos-border) !important; backdrop-filter: blur(12px); }
:host .dos-inspector-head strong { color: var(--dos-text-0); font-size: 12px; font-weight: 700; }
:host .dos-inspector-head span { color: var(--dos-text-2); font-size: 10px; }
:host .dos-inspector-content { min-height: 0; }
:host .dos-inspector-content > div { padding: 14px !important; }
:host .dos-inspector-content label { font-size: 11px !important; font-weight: 550 !important; }
:host .dos-inspector-content h3 { margin-bottom: 12px !important; font-size: 14px !important; }
:host .dos-inspector-content h4 { margin-bottom: 9px !important; color: var(--dos-text-1) !important; font-size: 10px !important; letter-spacing: 0.07em; text-transform: uppercase; }
:host .dos-inspector-content section { border-color: var(--dos-border) !important; }
:host .dos-inspector-content select { min-width: 0; }
:host .dos-main { flex: 1 1 auto; min-width: 0; overflow: auto; background: radial-gradient(ellipse at 50% 0%, rgba(39, 39, 42, 0.58), transparent 68%), #09090b !important; }
:host .dos-canvas-viewport { display: flex; min-height: 100%; justify-content: center; padding: 24px; }
:host .dos-canvas-page { flex: 0 0 auto; max-width: 100%; transition: width 180ms ease; }
:host .dos-mobile-nav { position: fixed; inset: auto 0 0; z-index: 4; height: calc(66px + env(safe-area-inset-bottom)); padding: 5px 12px env(safe-area-inset-bottom); align-items: center; justify-content: space-around; background: rgba(15, 15, 18, 0.96); border-top: 1px solid var(--dos-border) !important; backdrop-filter: blur(18px); }
:host .dos-mobile-nav button { display: flex; flex: 1; height: 54px; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding: 4px 6px !important; border: 1px solid transparent !important; border-radius: 10px !important; color: var(--dos-text-2) !important; background: transparent !important; font-size: 10px !important; }
:host .dos-mobile-nav button[aria-pressed="true"] { color: #d9fbe5 !important; background: rgba(34, 197, 94, 0.12) !important; border-color: rgba(34, 197, 94, 0.18) !important; }
:host .dos-property-section { border-color: var(--dos-border) !important; }
:host .dos-json-overlay { position: fixed; inset: 0; z-index: 20; display: flex; align-items: flex-end; justify-content: center; background: rgba(0, 0, 0, 0.44); }
:host .dos-json-drawer { width: 100%; height: min(56vh, 540px); min-height: 240px; display: flex; flex-direction: column; overflow: hidden; color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; border: 1px solid var(--dos-border) !important; border-bottom: 0 !important; border-radius: 14px 14px 0 0; box-shadow: 0 -16px 50px rgba(0, 0, 0, 0.42); }
:host .dos-json-header { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 16px; background: var(--dos-bg-1) !important; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-json-title { display: flex; flex-direction: column; gap: 2px; min-width: max-content; }
:host .dos-json-title strong { color: var(--dos-text-0); font-size: 13px; }
:host .dos-json-title span { color: var(--dos-text-2); font-size: 10px; }
:host .dos-json-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 6px; }
:host .dos-json-close { min-width: 30px; padding: 2px 8px !important; font-size: 19px !important; line-height: 1; }
:host .dos-json-error { flex: 0 0 auto; max-height: 72px; overflow: auto; padding: 8px 14px; color: #fecaca; background: rgba(127, 29, 29, 0.28); border-bottom: 1px solid rgba(239, 68, 68, 0.32); font-size: 11px; white-space: pre-wrap; }
:host .dos-json-body { flex: 1; min-height: 0; overflow: hidden; }
:host .dos-json-body textarea, :host .dos-json-body pre { display: block; width: 100%; height: 100%; min-height: 0; margin: 0; padding: 14px 16px !important; overflow: auto; resize: none; border: 0 !important; border-radius: 0 !important; color: #d4d4d8 !important; background: #09090b !important; font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace !important; font-size: 11px !important; line-height: 1.6; white-space: pre; }
@media (max-width: 760px) {
  :host .dos-json-overlay { z-index: 20; }
  :host .dos-json-drawer { height: min(68vh, 620px); }
  :host .dos-json-header { align-items: flex-start; flex-direction: column; gap: 8px; padding: 10px; }
  :host .dos-json-title { flex-direction: row; align-items: baseline; gap: 8px; }
  :host .dos-json-actions { width: 100%; justify-content: flex-start; }
  :host .dos-json-body textarea, :host .dos-json-body pre { padding: 10px !important; }
}
 :host .dos-assistant-drawer { position: absolute; top: 56px; right: 0; bottom: 0; z-index: 6; width: min(380px, 100%); display: flex; flex-direction: column; color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; border-left: 1px solid var(--dos-border) !important; box-shadow: -10px 0 30px rgba(0, 0, 0, 0.24); transform: translateX(100%); transition: transform 180ms ease; pointer-events: none; }
:host .dos-assistant-drawer.is-open { transform: translateX(0); pointer-events: auto; }
:host .dos-assistant-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-assistant-header > div { display: flex; flex-direction: column; gap: 2px; }
:host .dos-assistant-header strong { font-size: 13px; }
:host .dos-assistant-header span { color: var(--dos-text-2); font-size: 10px; }
:host .dos-assistant-header button { min-height: 28px; width: 28px; padding: 0 !important; font-size: 18px !important; line-height: 1; }
:host .dos-assistant-messages { flex: 1; overflow: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
:host .dos-assistant-empty { margin: auto 8px; color: var(--dos-text-2); font-size: 12px; line-height: 1.6; text-align: center; }
:host .dos-assistant-message { max-width: 92%; padding: 9px 10px; border-radius: 9px; white-space: pre-wrap; font-size: 12px; line-height: 1.5; }
:host .dos-assistant-message.user { align-self: flex-end; background: var(--dos-bg-3); color: var(--dos-text-0); }
:host .dos-assistant-message.agent { align-self: flex-start; background: var(--dos-green-glow); color: var(--dos-text-0); border: 1px solid rgba(34, 197, 94, 0.14); }
:host .dos-assistant-input { padding: 10px; border-top: 1px solid var(--dos-border) !important; display: flex; flex-direction: column; gap: 8px; }
:host .dos-assistant-input textarea { min-height: 72px; resize: vertical; }
 :host .dos-design-drawer { position: absolute; top: 56px; right: 0; bottom: 0; z-index: 7; width: min(360px, 100%); display: flex; flex-direction: column; color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; border-left: 1px solid var(--dos-border) !important; box-shadow: -10px 0 30px rgba(0, 0, 0, 0.24); transform: translateX(100%); transition: transform 180ms ease; pointer-events: none; }
:host .dos-design-drawer.is-open { transform: translateX(0); pointer-events: auto; }
:host .dos-design-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-design-header > div { display: flex; flex-direction: column; gap: 2px; }
:host .dos-design-header strong { font-size: 13px; }
:host .dos-design-header span { color: var(--dos-text-2); font-size: 10px; }
:host .dos-design-header button { min-height: 28px; width: 28px; padding: 0 !important; font-size: 18px !important; line-height: 1; }
:host .dos-design-content { flex: 1; overflow: auto; padding: 16px; }
:host .dos-design-footer { padding: 12px 16px; border-top: 1px solid var(--dos-border) !important; display: flex; flex-direction: column; gap: 8px; }
:host .dos-design-footer [role="status"] { color: var(--dos-text-1) !important; font-size: 11px; }
:host .dos-kit-design-panel { display: flex; flex-direction: column; gap: 16px; }
:host .dos-kit-design-panel h3 { margin: 0 0 8px; color: var(--dos-text-1); font-size: 10px; letter-spacing: 0.07em; text-transform: uppercase; }
:host .dos-kit-design-presets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
:host .dos-kit-design-presets button { min-height: 34px; padding: 7px 9px !important; text-align: left; }
:host .dos-kit-design-group { min-width: 0; margin: 0; padding: 10px; border: 1px solid var(--dos-border) !important; border-radius: 9px; }
:host .dos-kit-design-group legend { padding: 0 5px; color: var(--dos-text-1); font-size: 10px; font-weight: 700; }
:host .dos-kit-design-token { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 7px 0; color: var(--dos-text-1); }
:host .dos-kit-design-token > span { min-width: 0; flex: 1 1 auto; }
:host .dos-kit-design-token small { display: block; margin-top: 3px; color: var(--dos-text-2); font-size: 10px; line-height: 1.4; }
:host .dos-kit-design-token select, :host .dos-kit-design-number-control { width: 52%; flex: 0 0 52%; }
:host .dos-kit-design-color-control { width: 52%; display: flex; flex: 0 0 52%; align-items: center; gap: 6px; }
:host .dos-kit-design-color-control input[type="color"] { flex: 0 0 38px; }
:host .dos-kit-design-color-control input[type="text"] { min-width: 0; }
:host .dos-kit-design-number-control { display: flex; align-items: center; gap: 6px; }
:host .dos-kit-design-number-control input { min-width: 0; }
:host .dos-kit-design-number-control > span { color: var(--dos-text-2); font-size: 10px; }
:host .dos-history-drawer { position: absolute; top: 56px; right: 0; bottom: 0; z-index: 5; width: min(340px, 100%); display: flex; flex-direction: column; color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; border-left: 1px solid var(--dos-border) !important; box-shadow: -10px 0 30px rgba(0, 0, 0, 0.22); transform: translateX(100%); transition: transform 180ms ease; pointer-events: none; }
:host .dos-history-drawer.is-open { transform: translateX(0); pointer-events: auto; }
:host .dos-history-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-history-header > div { display: flex; align-items: baseline; gap: 8px; }
:host .dos-history-header strong { font-size: 13px; }
:host .dos-history-header span { color: var(--dos-text-2); font-size: 10px; }
:host .dos-history-header button { min-height: 28px; width: 28px; padding: 0 !important; font-size: 18px !important; line-height: 1; }
:host .dos-history-list { flex: 1; overflow: auto; padding: 8px; }
:host .dos-history-entry { display: block; width: 100%; margin-bottom: 3px; padding: 11px 12px !important; text-align: left; border: 1px solid transparent !important; border-radius: 8px !important; color: var(--dos-text-1) !important; background: transparent !important; }
:host .dos-history-entry:hover:not(:disabled) { background: var(--dos-bg-3) !important; border-color: var(--dos-border) !important; }
:host .dos-history-current { color: var(--dos-text-0) !important; background: var(--dos-green-glow) !important; }
:host .dos-history-entry-meta, :host .dos-history-current > div:first-child { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; color: var(--dos-text-2); font-size: 10px; }
:host .dos-history-entry-meta + span, :host .dos-history-current > div:last-child { font-size: 12px; }
:host .dos-history-badge { display: inline-flex; padding: 2px 6px; border-radius: 999px; color: var(--dos-green) !important; background: rgba(34, 197, 94, 0.1) !important; font-size: 9px !important; font-weight: 700; }
:host .dos-history-empty { padding: 18px 8px; color: var(--dos-text-2); text-align: center; font-size: 11px; }
:host ::-webkit-scrollbar { width: 6px; height: 6px; }
:host ::-webkit-scrollbar-track { background: transparent; }
:host ::-webkit-scrollbar-thumb { background: #27272a; border-radius: 4px; }
:host ::-webkit-scrollbar-thumb:hover { background: #3a3a3f; }
:host button:focus-visible, :host a:focus-visible, :host input:focus-visible, :host select:focus-visible, :host textarea:focus-visible { outline: 2px solid var(--dos-green) !important; outline-offset: 2px; }
/* The light palette is scoped to editor chrome. The authored page remains inside CanvasFrame's separate iframe. */
:host([data-designos-appearance="light"]) .dos-toolbar,
:host([data-designos-appearance="light"]) .dos-sidebar,
:host([data-designos-appearance="light"]) .dos-inspector,
:host([data-designos-appearance="light"]) .dos-mobile-nav,
:host([data-designos-appearance="light"]) .dos-json-drawer,
:host([data-designos-appearance="light"]) .dos-assistant-drawer,
:host([data-designos-appearance="light"]) .dos-design-drawer,
:host([data-designos-appearance="light"]) .dos-history-drawer {
  --dos-bg-0: #f8fafc;
  --dos-bg-1: #ffffff;
  --dos-bg-2: #f8fafc;
  --dos-bg-3: #f1f5f9;
  --dos-bg-4: #e2e8f0;
  --dos-border: #d7dee8;
  --dos-border-hover: #b9c5d6;
  --dos-text-0: #111827;
  --dos-text-1: #475569;
  --dos-text-2: #64748b;
  --dos-green: #15803d;
  --dos-green-glow: rgba(21, 128, 61, 0.12);
  color-scheme: light;
}
:host([data-designos-appearance="light"]) .dos-toolbar {
  color: #111827 !important;
  background: #ffffff !important;
  border-color: #d7dee8 !important;
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.04);
}
:host([data-designos-appearance="light"]) .dos-toolbar-group {
  background: #f8fafc !important;
  border-color: #d7dee8 !important;
}
:host([data-designos-appearance="light"]) .dos-sidebar,
:host([data-designos-appearance="light"]) .dos-inspector {
  background: #ffffff !important;
}
:host([data-designos-appearance="light"]) .dos-sidebar-tabs,
:host([data-designos-appearance="light"]) .dos-inspector-head,
:host([data-designos-appearance="light"]) .dos-mobile-nav {
  background: #ffffff !important;
}
:host([data-designos-appearance="light"]) .dos-canvas-page {
  background: radial-gradient(ellipse at 50% 0%, rgba(39, 39, 42, 0.58), transparent 68%), #09090b;
}
:host([data-designos-appearance="light"]) .dos-main {
  background: radial-gradient(ellipse at 50% 0%, rgba(226, 232, 240, 0.9), transparent 68%), #f1f5f9 !important;
}
:host([data-designos-appearance="light"]) .dos-toolbar button[aria-pressed="true"],
:host([data-designos-appearance="light"]) .dos-mobile-nav button[aria-pressed="true"],
:host([data-designos-appearance="light"]) .dos-sidebar .dos-layer-row.is-selected {
  color: #14532d !important;
}
:host([data-designos-appearance="light"]) .dos-json-body textarea,
:host([data-designos-appearance="light"]) .dos-json-body pre {
  color: #111827 !important;
  background: #f8fafc !important;
}
:host([data-designos-appearance="light"]) .dos-json-error,
:host([data-designos-appearance="light"]) [role="alert"] {
  color: #991b1b !important;
  background: #fef2f2 !important;
  border-color: #fecaca !important;
}
:host([data-designos-appearance="light"]) .dos-publish-feedback.is-success { color: #166534 !important; }
:host([data-designos-appearance="light"]) .dos-publish-feedback.is-error { color: #b91c1c !important; }
:host([data-designos-appearance="light"]) .dos-sidebar::-webkit-scrollbar-thumb,
:host([data-designos-appearance="light"]) .dos-inspector::-webkit-scrollbar-thumb,
:host([data-designos-appearance="light"]) .dos-sidebar-content::-webkit-scrollbar-thumb,
:host([data-designos-appearance="light"]) .dos-history-list::-webkit-scrollbar-thumb,
:host([data-designos-appearance="light"]) .dos-json-body textarea::-webkit-scrollbar-thumb { background: #cbd5e1; }
@media (max-width: 1180px) {
  :host .dos-toolbar { gap: 10px; padding: 0 10px !important; }
  :host .dos-toolbar-actions { gap: 5px; }
  :host .dos-toolbar-button { padding: 0 7px !important; }
  :host .dos-toolbar-label { display: none; }
  :host .dos-sidebar { flex-basis: 240px; }
  :host .dos-inspector { flex-basis: 285px; }
}
@media (max-width: 900px) {
  :host .dos-toolbar { position: sticky; height: auto !important; min-height: 108px !important; flex-direction: column; align-items: stretch; justify-content: center; gap: 5px; padding: 7px 10px !important; }
  :host .dos-toolbar-brand { min-height: 28px; }
  :host .dos-toolbar-actions { width: 100%; min-width: 0; flex: 0 0 auto; justify-content: flex-start; gap: 6px; margin-left: 0 !important; overflow-x: auto; overflow-y: hidden; flex-wrap: nowrap; scrollbar-width: none; }
  :host .dos-toolbar-actions::-webkit-scrollbar { display: none; }
  :host .dos-toolbar-group { flex: 0 0 auto; }
  :host .dos-toolbar-button { width: 40px; min-width: 40px; height: 40px; min-height: 40px; padding: 0 !important; }
  :host .dos-publish-wrap { flex: 0 0 auto; }
  :host .dos-publish-button { width: 40px; min-width: 40px; height: 40px; min-height: 40px; padding: 0 !important; }
  :host .dos-publish-feedback, :host .dos-publish-link { display: none; }
  :host .dos-editor-layout { height: calc(100dvh - 172px - env(safe-area-inset-bottom)) !important; min-height: min(240px, calc(100dvh - 172px - env(safe-area-inset-bottom))); overflow: hidden; }
  :host .dos-sidebar, :host .dos-inspector, :host main.dos-main { display: none; width: 100% !important; height: 100% !important; min-height: 0 !important; max-height: none !important; flex: 1 1 100% !important; border: 0 !important; }
  :host .dos-editor-layout[data-mobile-panel="structure"] .dos-sidebar { display: flex; }
  :host .dos-editor-layout[data-mobile-panel="canvas"] main.dos-main { display: block; }
  :host .dos-editor-layout[data-mobile-panel="properties"] .dos-inspector { display: flex; }
  :host .dos-mobile-nav { display: flex; }
  :host .dos-canvas-viewport { min-height: 100%; padding: 12px; }
  :host .dos-assistant-drawer, :host .dos-design-drawer, :host .dos-history-drawer { top: 108px; bottom: calc(66px + env(safe-area-inset-bottom)); width: 100%; border-left: 0 !important; border-radius: 16px 16px 0 0; }
}
@media (max-width: 480px) {
  :host .dos-toolbar-brand strong { font-size: 12px; }
  :host .dos-toolbar-actions { gap: 4px; }
  :host .dos-toolbar-group { padding: 2px; }
  :host .dos-toolbar-button { width: 40px; min-width: 40px; }
  :host .dos-mobile-nav { padding-left: 6px; padding-right: 6px; }
  :host .dos-sidebar-tabs button { min-height: 42px; }
}
`;

interface Props {
  children: ReactNode;
  appearance?: EditorAppearance;
}

export function EditorStyleBoundary({ children, appearance = "dark" }: Props) {
  const [shadowRoot, setShadowRoot] = useState<ShadowRoot | null>(null);
  const attachShadowRoot = useCallback((host: HTMLDivElement | null) => {
    if (!host) return;
    const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    if (!root.querySelector("style[data-designos-editor-baseline]")) {
      const style = host.ownerDocument.createElement("style");
      style.dataset.designosEditorBaseline = "true";
      style.textContent = EDITOR_BASE_STYLES;
      root.appendChild(style);
    }
    setShadowRoot(root);
  }, []);

  return (
    <div ref={attachShadowRoot} data-designos-editor-host="true" data-designos-appearance={appearance}>
      {shadowRoot ? createPortal(children, shadowRoot) : null}
    </div>
  );
}
