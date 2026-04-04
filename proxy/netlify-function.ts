import type { Context } from "@netlify/functions";

export default async (request: Request, context: Context) => {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace(/^\/.netlify\/functions\/proxy/, "") + url.search;
  const targetUrl = `https://api.steampowered.com${targetPath}`;

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { headers });
  }

  const response = await fetch(targetUrl);
  const body = await response.text();

  return new Response(body, {
    status: response.status,
    headers: {
      ...headers,
      "Content-Type": response.headers.get("Content-Type") || "application/json",
    },
  });
};
