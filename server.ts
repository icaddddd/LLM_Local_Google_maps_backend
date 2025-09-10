// src/server.ts
import express from "express";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import searchRoutes from "./src/routes/searchRoutes";

dotenv.config();

if (!process.env.GOOGLE_API_KEY)
  throw new Error("GOOGLE_API_KEY required in .env");

const app = express();
app.use(helmet());
app.use(express.json({ limit: "10kb" }));
app.use(
  cors({
    origin: ["http://localhost:5173"], // adjust to your frontend domains
  })
);
const limiter = rateLimit({ windowMs: 60 * 1000, max: 100 });
app.use("/api/", limiter);

// Register routes
app.use("/api", searchRoutes);

const PORT: number = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
