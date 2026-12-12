import { useToolsOverlay } from "@/lib/tools-overlay";
import { LazyToolsOverlay } from "./lazy-overlays";

/** Loads the Library, VS Code and Keychain panels only once one of the rail icons opens them. */
export function ToolsOverlayGate() {
  const open = useToolsOverlay();
  return open ? <LazyToolsOverlay /> : null;
}
