// Read before main.tsx's first-paint writes: applySkin stamps fr-skin on every boot.
const PRIOR_RUN_KEYS = ["fr-skin", "fr-installed", "fr-email-gate", "fr-drafts", "fr-show-threads"];

export function hasPriorRun(store: Pick<Storage, "getItem"> | undefined): boolean {
  try {
    return PRIOR_RUN_KEYS.some((key) => store?.getItem(key) != null);
  } catch {
    return false;
  }
}
