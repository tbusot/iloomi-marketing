'use client';

import { useEffect } from 'react';
import { AppStoreLink } from '@/components/ui/AppStoreLink';
import { appStoreUrl, trackAppStoreClick } from '@/lib/appStore';

export function AppStoreRedirect({ placement }: { placement: string }) {
  useEffect(() => {
    const href = appStoreUrl(placement);
    const go = () => window.location.replace(href);
    // GA loads after the page is interactive. Give it a moment so the click is
    // counted, then leave once it's sent (or right away if GA never shows up).
    const started = Date.now();
    let timer = 0;
    const send = () => {
      if ((window as { gtag?: unknown }).gtag || Date.now() - started > 1200) {
        trackAppStoreClick(placement, href, go, 800);
      } else {
        timer = window.setTimeout(send, 100);
      }
    };
    send();
    return () => window.clearTimeout(timer);
  }, [placement]);

  return (
    <p className="text-lg text-muted">
      Opening the App Store…{' '}
      <AppStoreLink placement={placement} target="_self" className="font-medium text-dark-green underline underline-offset-4">
        Tap here if nothing happens
      </AppStoreLink>
    </p>
  );
}
