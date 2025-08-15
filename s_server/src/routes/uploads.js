import express from "express";
import multer from "multer";
import { bucket } from "../firebaseAdmin.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
export const router = express.Router();

router.post("/image", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const ext = (req.file.originalname.split(".").pop() || "jpg").toLowerCase();
    const filename = `tours/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const file = bucket.file(filename);

    await file.save(req.file.buffer, { contentType: req.file.mimetype, resumable: false });
    const [url] = await file.getSignedUrl({ action: "read", expires: Date.now() + 1000 * 60 * 60 * 24 * 365 });
    res.status(201).json({ url, path: filename });
  } catch (err) {
    console.error("Upload image error:", err);
    res.status(500).json({ error: "Failed to upload image" });
  }
});
