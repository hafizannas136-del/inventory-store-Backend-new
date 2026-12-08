
import { createServer } from "node:http";
import {
  changeInventory,
  getInventory,
  InventoryError
} from "./lib/inventory.mjs";

const allowedOrigins = [
  "http://localhost:3000",
  "https://inventory-nine-smoky.vercel.app"
];

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "0.0.0.0";

async function readChange(request) {
  if (
    request.headers["content-type"]?.split(";")[0].trim() !==
    "application/json"
  ) {
    throw new InventoryError("Send an application/json request.", 415);
  }

  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;

    if (size > 1024 * 1024) {
      throw new InventoryError("Request is too large.", 413);
    }

    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new InventoryError("Invalid JSON request.");
  }
}

createServer(async (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Vary", "Origin");

  const json = (status, data) => {
    response.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8"
    });
    response.end(JSON.stringify(data));
  };

  const origin = request.headers.origin;

  // CORS configuration
  if (origin && !allowedOrigins.includes(origin)) {
    return json(403, {
      error: "This frontend origin is not allowed."
    });
  }

  if (origin) {
    response.setHeader("Access-Control-Allow-Origin", origin);
  }

  response.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );

  response.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );

  // Handle browser preflight request
  if (request.method === "OPTIONS") {
    response.writeHead(204);
    return response.end();
  }

  if (request.url?.split("?")[0] !== "/api/inventory") {
    return json(404, {
      error: "Endpoint not found."
    });
  }

  try {
    switch (request.method) {
      case "GET":
        return json(200, getInventory());

      case "POST":
        return json(
          200,
          changeInventory(await readChange(request))
        );

      default:
        response.setHeader("Allow", "GET, POST, OPTIONS");
        return json(405, {
          error: "Method not allowed."
        });
    }
  } catch (error) {
    if (error instanceof InventoryError) {
      return json(error.status, {
        error: error.message
      });
    }

    console.error("StoreFlow inventory request failed", error);

    return json(500, {
      error: "The inventory backend is unavailable."
    });
  }
}).listen(port, host, () => {
  console.log(
    `StoreFlow backend listening at http://${host}:${port}`
  );
});
