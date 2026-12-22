import { cacheLife } from "next/cache";

/** Cached so footers can be prerendered; daily, so it is right on January 1. */
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
