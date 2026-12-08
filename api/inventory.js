import { changeInventory, getInventory, InventoryError } from "../lib/inventory.js";

const allowedOrigins = new Set([
  "http://localhost:3000",
  "https://inventory-nine-smoky.vercel.app",
  "https://inventory-odl4.vercel.app",
  process.env.FRONTEND_ORIGIN
].filter(Boolean));

function parseChange(body) {
  if (typeof body !== "string") return body;
  try {
    return JSON.parse(body);
  } catch {
    throw new InventoryError("Invalid JSON request.");
  }
}

export default function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Vary", "Origin");

  const origin = request.headers.origin;
  if (origin && !allowedOrigins.has(origin)) {
    return response.status(403).json({ error: "This frontend origin is not allowed." });
  }

  if (origin) response.setHeader("Access-Control-Allow-Origin", origin);
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");

  try {
    switch (request.method) {
      case "OPTIONS":
        return response.status(204).end();
      case "GET":
        return response.status(200).json(getInventory());
      case "POST":
        if (request.headers["content-type"]?.split(";")[0].trim() !== "application/json") {
          return response.status(415).json({ error: "Send an application/json request." });
        }
        return response.status(200).json(changeInventory(parseChange(request.body)));
      default:
        response.setHeader("Allow", "GET, POST, OPTIONS");
        return response.status(405).json({ error: "Method not allowed." });
    }
  } catch (error) {
    if (error instanceof InventoryError) {
      return response.status(error.status).json({ error: error.message });
    }
    console.error("StoreFlow inventory request failed", error);
    return response.status(500).json({ error: "The inventory backend is unavailable." });
  }
}
