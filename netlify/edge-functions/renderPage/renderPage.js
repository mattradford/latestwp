import { fetchWordPressVersion } from "../lib/wpVersion.js";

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

  const safe = ver.replace(/[^0-9A-Za-z.\- ]/g, "");
  const html = (await page.text()).replaceAll("{{version}}", safe);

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
