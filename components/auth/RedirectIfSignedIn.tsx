import { redirect } from "next/navigation";

import { getSession } from "@/lib/access";
import { localizedPath, type Locale } from "@/lib/i18n/routing";

/**
 * Sends already signed-in visitors to the app. Render it inside <Suspense> so
 * the session read never holds back the auth page itself.
 */
export async function RedirectIfSignedIn({ locale }: { locale: Locale }) {
  if (await getSession()) {
    redirect(localizedPath(locale, "/app"));
  }
  return null;
}
