import type { Logger, Plugin } from "vite";
import { DEFAULT_NAME, SITE_URL, displayName, fillName } from "./src/site/identity.ts";

// Google's first pass and link previews (LinkedIn, Discord, Slack...) read
// index.html as it is sent, before any JavaScript runs. So at build time
// this asks the backend for the name (About) and page description, and
// writes them into <title>, the description and the Open Graph tags.
//
// If the backend doesn't answer in time (the free Render server may be
// asleep), it uses the defaults from src/site/identity.ts. It never fails
// the build. The backend asks Vercel to rebuild when the name or the
// description changes (backend/app/deploy_hook.py).

const TIMEOUT_MS = 10_000;

interface SiteResponse {
  settings?: { siteDescription?: string };
  about?: { name?: string } | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function loadMeta(apiUrl: string, logger?: Logger): Promise<{ name: string; description: string }> {
  try {
    if (!apiUrl) throw new Error("VITE_API_URL is not set");
    const res = await fetch(`${apiUrl}/api/site`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as SiteResponse;
    const name = displayName(data.about?.name);
    logger?.info(`[site-meta] using name "${name}" from ${apiUrl}`);
    return { name, description: fillName(data.settings?.siteDescription, name) };
  } catch (err) {
    logger?.warn(`[site-meta] couldn't reach the backend (${String(err)}), using "${DEFAULT_NAME}"`);
    return { name: DEFAULT_NAME, description: fillName("", DEFAULT_NAME) };
  }
}

export default function siteMeta(): Plugin {
  let apiUrl = "";
  let logger: Logger | undefined;

  return {
    name: "site-meta",
    apply: "build",
    configResolved(config) {
      apiUrl = (config.env.VITE_API_URL ?? "").replace(/\/+$/, "");
      logger = config.logger;
    },
    async transformIndexHtml(html) {
      try {
        const { name, description } = await loadMeta(apiUrl, logger);
        const title = escapeHtml(name);
        const desc = escapeHtml(description);
        const tags = [
          `<meta property="og:type" content="website" />`,
          `<meta property="og:url" content="${SITE_URL}/" />`,
          `<meta property="og:title" content="${title}" />`,
          `<meta property="og:description" content="${desc}" />`,
          `<meta property="og:image" content="${SITE_URL}/assets/blackhole-poster.jpg" />`,
        ].join("\n    ");
        return html
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/<meta\s+name="description"[\s\S]*?\/>/, () => `<meta name="description" content="${desc}" />`)
          .replace("</head>", () => `  ${tags}\n  </head>`);
      } catch (err) {
        logger?.warn(`[site-meta] skipped: ${String(err)}`);
        return html;
      }
    },
  };
}
