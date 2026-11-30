import { fetchWordPressVersion } from "../lib/wpVersion.js";
import { escapeHtml, fetchReleaseCover } from "../lib/releaseCover.js";

// Runs before the static index.html is served and writes the version into it,
// so the browser gets finished HTML with no client-side fetch.
export default async (request, context) => {
  const page = await context.next();
  if (!page.ok || !page.headers.get("content-type")?.includes("text/html")) {
    return page;
  }

  let ver;
  try {
    ver = await fetchWordPressVersion();
  } catch (error) {
    console.error("An error occurred:", error);
    ver = "not found";
  }

  let cover = null;
  if (ver !== "not found") {
    try {
      cover = await fetchReleaseCover(ver);
    } catch (error) {
      console.error("Cover art lookup failed:", error);
    }
  }

  const safe = ver.replace(/[^0-9A-Za-z.\- ]/g, "");
  const html = (await page.text())
    .replaceAll("{{version}}", safe)
    .replace("{{cover}}", coverHtml(cover));

  const headers = new Headers(page.headers);
  headers.delete("content-length");
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  // Cache the rendered page on Netlify's CDN for 5 minutes, then serve stale
  // for up to a day while it refreshes in the background.
  headers.set(
    "netlify-cdn-cache-control",
    ver === "not found"
      ? "no-store"
      : "public, s-maxage=300, stale-while-revalidate=86400",
  );

  return new Response(html, { status: page.status, headers });
};

export const config = {
  path: ["/", "/index.html"],
  cache: "manual",
};

function coverHtml(cover) {
  if (!cover) return "";
  const name = cover.name ? escapeHtml(cover.name) : null;
  const alt = `Cover art for WordPress ${cover.major}${name ? ` “${name}”` : ""}`;
  const img = `<img class="cover-art" src="${escapeHtml(cover.image)}" srcset="${escapeHtml(cover.image)} 1x, ${escapeHtml(cover.image2x)} 2x" width="300" height="300" alt="${alt}">`;
  const caption = name
    ? `<figcaption>${cover.url ? `<a href="${escapeHtml(cover.url)}">${name}</a>` : name}</figcaption>`
    : "";
  return `<figure class="cover">${img}${caption}</figure>`;
}
