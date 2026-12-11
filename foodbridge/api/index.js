import { app } from "../backend/src/server.js";

export default function handler(req, res) {
  try {
    const urlObj = new URL(req.url, "http://localhost");
    const fbPath = urlObj.searchParams.get("__fb_path");
    if (fbPath !== null) {
      urlObj.searchParams.delete("__fb_path");
      const qs = urlObj.searchParams.toString();
      req.url = `/api/${fbPath}${qs ? `?${qs}` : ""}`;
    }
  } catch {
    // Keep original req.url if URL parsing fails
  }
  return app(req, res);
}
