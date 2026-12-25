import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/lib/i18n/navigation";

/**
 * The delivered logo file as it is: mark, "BusyFlix.com" and the line
 * "by WStudio | WGroup". Its lettering is white, so it needs a dark surface.
 * The slim bars use <Wordmark> instead.
 */
export function FooterLogo({ href }: { href: string }) {
  const t = useTranslations("common");
  return (
    // The file has an empty margin of about a tenth of its width; the negative
    // margins line the lettering up with the text around it.
    <Link
      href={href}
      aria-label={t("appName")}
      className="-ml-6 -mt-6 block w-72 max-w-full"
    >
      <Image
        src="/BusyFlix.com-Seffaf.svg"
        alt=""
        width={960}
        height={880}
        className="h-auto w-full"
      />
    </Link>
  );
}
