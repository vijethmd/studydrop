const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

app.use(
  cors({
    origin: [frontendUrl, /\.vercel\.app$/],
    credentials: true
  })
);
app.use(helmet());
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

app.get("/", (_req, res) => {
  res.json({
    name: "StudyDrop Backend",
    status: "ok",
    message: "Render backend is running.",
    docs: {
      health: "/api/health",
      config: "/api/config"
    }
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    timestamp: new Date().toISOString(),
    service: "studydrop-backend"
  });
});

app.get("/api/config", (_req, res) => {
  res.json({
    ok: true,
    frontendUrl,
    hasSupabaseUrl: Boolean(process.env.SUPABASE_URL),
    hasServiceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
  });
});

app.use((_req, res) => {
  res.status(404).json({
    ok: false,
    error: "Route not found"
  });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    ok: false,
    error: "Internal server error"
  });
});

app.listen(port, () => {
  console.log(`StudyDrop backend listening on port ${port}`);
});
