'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { appStoreUrl, captureVisitSource, getVisitSource, trackAppStoreClick } from '@/lib/appStore';

const noSubscribe = () => () => {};

/** The visitor's utm_source; "direct" on the server and first render. */
export function useVisitSource() {
  return useSyncExternalStore(noSubscribe, getVisitSource, () => 'direct');
}

/** Saves the landing page's utm_source for the session. Mounted once in the root layout. */
export function VisitSourceCapture() {
  useEffect(() => {
    captureVisitSource();
  }, []);
  return null;
}

interface AppStoreLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** Stable short name for where the link is, e.g. "footer". Sent to GA and in the App Store `ct`. */
  placement: string;
}

/** A link to Iloomi on the App Store, with install attribution and a GA4 `app_store_click`. */
export function AppStoreLink({ placement, onClick, children, ...rest }: AppStoreLinkProps) {
  const href = appStoreUrl(placement, useVisitSource());
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      {...rest}
      href={href}
      onClick={(event) => {
        trackAppStoreClick(placement, event.currentTarget.href);
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
