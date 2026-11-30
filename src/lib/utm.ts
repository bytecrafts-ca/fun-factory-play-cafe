/** Campaign query keys we persist across the visit. */
export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

const STORAGE_KEY = "ff_utm";

function isBrowser() {
  return typeof window !== "undefined";
}

/** Read UTM / click-id params from a URLSearchParams or the current location. */
export function readUtmFromSearch(search?: string | URLSearchParams): UtmParams {
  const params =
    typeof search === "string" || search === undefined
      ? new URLSearchParams(search ?? (isBrowser() ? window.location.search : ""))
      : search;

  const out: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key)?.trim();
    if (value) out[key] = value.slice(0, 200);
  }
  return out;
}

export function loadStoredUtm(): UtmParams {
  if (!isBrowser()) return {};
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as UtmParams;
    if (!parsed || typeof parsed !== "object") return {};
    const out: UtmParams = {};
    for (const key of UTM_KEYS) {
      const value = parsed[key];
      if (typeof value === "string" && value.trim()) out[key] = value.trim().slice(0, 200);
    }
    return out;
  } catch {
    return {};
  }
}

export function saveUtm(params: UtmParams): UtmParams {
  if (!isBrowser() || Object.keys(params).length === 0) return loadStoredUtm();
  const merged = { ...loadStoredUtm(), ...params };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    /* private mode / quota — ignore */
  }
  return merged;
}

/** First-touch for this tab: capture from URL, keep earlier values if already set. */
export function captureUtmFromLocation(): UtmParams {
  const fromUrl = readUtmFromSearch();
  if (Object.keys(fromUrl).length === 0) return loadStoredUtm();
  const existing = loadStoredUtm();
  // First touch wins within the session so mid-visit internal links don't overwrite.
  const merged: UtmParams = { ...fromUrl, ...existing };
  return saveUtm(merged);
}

export function getUtm(): UtmParams {
  return loadStoredUtm();
}

/** Append stored campaign params to an absolute or relative URL (skip keys already present). */
export function appendUtmToUrl(href: string, params: UtmParams = loadStoredUtm()): string {
  if (!href || Object.keys(params).length === 0) return href;
  try {
    const url = new URL(href, isBrowser() ? window.location.origin : "https://funfactoryplay.ca");
    for (const key of UTM_KEYS) {
      const value = params[key];
      if (value && !url.searchParams.has(key)) {
        url.searchParams.set(key, value);
      }
    }
    // Preserve relative links as relative when they started that way.
    if (href.startsWith("/") && !href.startsWith("//")) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
    return url.toString();
  } catch {
    return href;
  }
}
