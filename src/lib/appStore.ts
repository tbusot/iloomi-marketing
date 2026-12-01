/**
 * App Store links with install attribution.
 *
 * App Store Connect credits installs to a campaign from the `pt` (provider
 * token) and `ct` (campaign token, max 40 chars) params on the apps.apple.com
 * URL. Every App Store link on the site carries `ct=web-<source>-<placement>`,
 * where <source> is the utm_source the visitor landed with (kept for the
 * session, since people land on one page and click on another), so installs
 * show up by campaign in App Store Connect instead of all as direct.
 *
 * Clicks also send a GA4 `app_store_click` event with the same placement.
 */

export const APP_STORE_URL = 'https://apps.apple.com/us/app/iloomi/id6467228839';
export const APP_STORE_PROVIDER_TOKEN = '126974970';

const SOURCE_KEY = 'iloomi_utm_source';
const DEFAULT_SOURCE = 'direct';
const MAX_CAMPAIGN_TOKEN = 40;

function sanitize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Remembers the utm_source on the current URL for the rest of the session. */
export function captureVisitSource() {
  if (typeof window === 'undefined') return;
  const source = new URLSearchParams(window.location.search).get('utm_source');
  if (!source) return;
  try {
    window.sessionStorage.setItem(SOURCE_KEY, source);
  } catch {
    // Storage blocked (private mode etc.): the URL is still read below.
  }
}

/** The visitor's utm_source this session, or "direct". Unsanitized. */
export function getVisitSource() {
  if (typeof window === 'undefined') return DEFAULT_SOURCE;
  captureVisitSource();
  const fromUrl = new URLSearchParams(window.location.search).get('utm_source');
  if (fromUrl) return fromUrl;
  try {
    return window.sessionStorage.getItem(SOURCE_KEY) || DEFAULT_SOURCE;
  } catch {
    return DEFAULT_SOURCE;
  }
}

/**
 * `web-<source>-<placement>`, sanitized to [a-z0-9-] and at most 40 chars.
 * A long source is shortened first so the placement survives.
 */
export function campaignToken(source: string, placement: string) {
  const place = sanitize(placement) || 'unknown';
  const room = MAX_CAMPAIGN_TOKEN - 'web-'.length - '-'.length - place.length;
  const src = (sanitize(source) || DEFAULT_SOURCE).slice(0, Math.max(room, 1)).replace(/-$/, '');
  return `web-${src}-${place}`.slice(0, MAX_CAMPAIGN_TOKEN).replace(/-$/, '');
}

export function appStoreUrl(placement: string, source: string = getVisitSource()) {
  const params = new URLSearchParams({
    pt: APP_STORE_PROVIDER_TOKEN,
    ct: campaignToken(source, placement),
    mt: '8',
  });
  return `${APP_STORE_URL}?${params}`;
}

type Gtag = (...args: unknown[]) => void;

/**
 * GA4 `app_store_click`. Sent by beacon so it survives the page navigating
 * away. `onSent` runs once GA has sent it, or after `timeoutMs` if GA isn't
 * loaded (dev, blocked) or slow.
 */
export function trackAppStoreClick(placement: string, href: string, onSent?: () => void, timeoutMs = 1000) {
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    onSent?.();
  };
  const w = window as unknown as { gtag?: Gtag; dataLayer?: unknown[] };
  // Before gtag.js loads, queue the event the same way the gtag snippet does.
  const gtag: Gtag =
    w.gtag ??
    function () {
      // eslint-disable-next-line prefer-rest-params
      (w.dataLayer = w.dataLayer || []).push(arguments);
    };
  gtag('event', 'app_store_click', {
    placement,
    page_path: window.location.pathname,
    link_url: href,
    transport_type: 'beacon',
    event_callback: finish,
    event_timeout: timeoutMs,
  });
  if (onSent) window.setTimeout(finish, timeoutMs + 200);
}
