import type { Metadata } from 'next';
import { AppStoreRedirect } from './AppStoreRedirect';

export const metadata: Metadata = {
  title: 'Get Iloomi on the App Store | Iloomi',
  robots: { index: false },
};

/**
 * Short link to the App Store (the desktop QR code points here). Forwards with
 * the same attribution and GA event as the site's App Store buttons.
 */
export default function AppIosPage() {
  return (
    <section className="px-6 pt-36 pb-32 text-center">
      <AppStoreRedirect placement="app_ios" />
    </section>
  );
}
