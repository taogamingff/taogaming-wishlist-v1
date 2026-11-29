
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({
      status: "error",
      message: "Method not allowed"
    });
  }

  const { uid, region } = req.query;
  const key = process.env.WISHLIST_API_KEY;
  const apiUrl = process.env.WISHLIST_API_URL;

  if (!uid) {
    return res.status(400).json({
      error: "Please provide UID."
    });
  }

  if (!region) {
    return res.status(400).json({
      error: "Please provide REGION."
    });
  }

  if (!key || !apiUrl) {
    return res.status(500).json({
      status: "error",
      message: "API configuration is missing."
    });
  }

  try {
    const url = new URL("/wish/wishlist", apiUrl);

    url.searchParams.set("uid", uid);
    url.searchParams.set("region", region.toUpperCase());
    url.searchParams.set("key", key);

    const response = await fetch(url, {
      signal: AbortSignal.timeout(15000)
    });

    const data = await response.json();

    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(502).json({
      status: "error",
      message: "Failed to fetch wishlist. Check UID/Region and try again."
    });
  }
}
