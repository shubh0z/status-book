import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { auth } from "./src/lib/auth";
import { toNodeHandler } from "better-auth/node";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Mount Better Auth API
  app.all("/api/auth/*", toNodeHandler(auth));

  // Example API route
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
