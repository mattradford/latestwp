// Finds a major release's cover art and name on wordpress.org/about/history.
// Each release there is a square image named "<major>.webp" followed by an
// <h3> linking to the release post. Returns null if it can't be found.
const HISTORY_URL = "https://wordpress.org/about/history/";

export async function fetchReleaseCover(version) {
  const major = version.match(/^(\d+\.\d+)/)?.[1];
  if (!major) return null;

  const response = await fetch(HISTORY_URL);
  if (!response.ok) return null;
  const html = await response.text();

  const escaped = major.replace(".", "\\.");
  const img = html.match(
    new RegExp(`src="(https://wordpress\\.org/files/[^"]*/${escaped}\\.webp)"`),
  );
  if (!img) return null;

  const after = html.slice(img.index, img.index + 3000);
  const link = after.match(/<h3[^>]*>\s*<a href="(https:\/\/wordpress\.org\/[^"]+)">([^<]+)<\/a>/);

  // Serve a 300px copy through WordPress.com's image CDN, as the page does.
  const path = img[1].replace(/^https:\/\//, "");
  return {
    major,
    image: `https://i0.wp.com/${path}?resize=300%2C300&ssl=1`,
    image2x: `https://i0.wp.com/${path}?resize=600%2C600&ssl=1`,
    name: link ? decodeEntities(link[2].trim()) : null,
    url: link ? link[1] : null,
  };
}

function decodeEntities(text) {
  return text
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

export function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
