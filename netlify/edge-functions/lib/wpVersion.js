// Shared by the page renderer and the /api route.
export async function fetchWordPressVersion() {
  const response = await fetch("https://api.wordpress.org/core/stable-check/1.0/");
  if (!response.ok) throw new Error("Failed to fetch WordPress versions.");

  const versions = await response.json();
  const latest = Object.keys(versions).find((v) => versions[v] === "latest");
  return latest ?? "not found";
}
