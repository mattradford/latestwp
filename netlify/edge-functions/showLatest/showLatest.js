import { fetchWordPressVersion } from "../lib/wpVersion.js";

export default async (request) => {

try {
  const ver = await fetchWordPressVersion();
  const url = new URL(request.url)
  const plain = url.searchParams.get("text")

  if (plain) {

    return new Response(ver, {
        headers: {
            "Content-Type": "text/plain",
        },
    });
  } else {
    const data = { ver };
    const jsonData = JSON.stringify(data);

    return new Response(jsonData, {
        headers: {
            "Content-Type": "application/json",
        },
    });
  }


} catch (error) {
  console.error("An error occurred:", error);
  const errorMessage = "Error: " + error.message;

  const data = { error: errorMessage };
  const jsonErrorData = JSON.stringify(data);

  return new Response(jsonErrorData, {
      status: 500,
      headers: {
          "Content-Type": "application/json",
      },
  });
}
}
