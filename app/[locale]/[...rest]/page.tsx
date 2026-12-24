import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "404" };

/**
 * Catches every address that no other route matches, so visitors get our own
 * 404 page (`../not-found.tsx`) in their language and not the Next.js default.
 */
export default function UnknownPage() {
  notFound();
}
