import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { router as toursRouter } from "./routes/tours.js";
import { router as uploadsRouter } from "./routes/uploads.js";
import { verifyAuth, requireAdmin } from "./middleware/auth.js";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.get("/", (req, res) => res.send("✅ Backend API is running..."));

// Public
app.use("/api/tours", toursRouter);

// Admin
app.use("/api/admin/tours", verifyAuth, requireAdmin, toursRouter);
app.use("/api/admin/uploads", verifyAuth, requireAdmin, uploadsRouter);

export default app;
