// Everything the site derives from your name. The name itself is set in
// ONE place: Admin → About → Full name. The tab title, the hero heading,
// the logo initials, the footer and the page description all come from it.
//
// This file has no imports on purpose: vite-plugin-site-meta.ts uses it
// too, at build time, outside the browser.

// Used until the backend has answered (and if it never does).
export const DEFAULT_NAME = "Javin Carlson";

// "{name}" is swapped for the name, so the description never goes stale.
export const DEFAULT_DESCRIPTION =
  "{name}, Computer Science and Engineering student at LTH, Lund University. Projects, experience and contact.";

export const SITE_URL = "https://www.javincarlson.com";

export function displayName(name: string | null | undefined): string {
  return name?.trim() || DEFAULT_NAME;
}

export function fillName(text: string | null | undefined, name: string): string {
  return (text?.trim() || DEFAULT_DESCRIPTION).replaceAll("{name}", name);
}

// "Javin Carlson" -> ["Javin", "Carlson"]: the last word goes on its own line.
export function splitName(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return [name.trim(), ""];
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}

// "Javin Carlson" -> "JC"
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}]/gu, "")[0] ?? "")
    .join("")
    .toUpperCase();
}

// The CV in frontend/public/assets. Swap that file to update it.
export const CV_URL = "/assets/resume.pdf";

// "Javin Carlson" -> "Javin Carlson CV.pdf", the name the download is saved as.
export function cvFileName(name: string): string {
  return `${name} CV.pdf`;
}
