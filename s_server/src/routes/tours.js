import express from "express";
import { db } from "../firebaseAdmin.js";
import slugify from "slugify";
import { z } from "zod";

export const router = express.Router();

const TourSchema = z.object({
  title: z.string().min(3),
  summary: z.string().min(10),
  description: z.string().min(10),
  price: z.number().min(0),
  currency: z.string().default("VND"),
  durationDays: z.number().int().min(1),
  startLocation: z.string().min(1),
  destinations: z.array(z.string()).min(1),
  startDates: z.array(z.string()).optional(),
  seatsTotal: z.number().int().min(1),
  seatsAvailable: z.number().int().min(0),
  ratingAvg: z.number().min(0).max(5).default(0),
  ratingCount: z.number().int().min(0).default(0),
  images: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  status: z.enum(["draft","published"]).default("draft")
});

function toSlug(input) {
  return slugify(input, { lower: true, strict: true, locale: "vi" });
}

router.get("/", async (req, res) => {
  try {
    const { status = "published", q = "" } = req.query;

    let ref = db.collection("tours");
    if (status) ref = ref.where("status", "==", status);

    // ❌ BỎ orderBy để tránh cần composite index
    const snap = await ref.limit(200).get();

    // ✅ Map & sort ở phía server (an toàn, dataset < vài nghìn)
    let items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    // ISO string có thể sort ổn định
    items.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

    // Tìm kiếm đơn giản
    if (q) {
      const keyword = String(q).toLowerCase();
      items = items.filter(t =>
        String(t.title || "").toLowerCase().includes(keyword) ||
        String(t.summary || "").toLowerCase().includes(keyword)
      );
    }

    res.json({ items });
  } catch (err) {
    console.error("GET /tours error:", err);
    res.status(500).json({ error: "Failed to list tours" });
  }
});


router.post("/", async (req, res) => {
  try {
    const parsed = TourSchema.parse(req.body);
    const now = new Date();
    const slug = toSlug(parsed.title);
    const data = {
      ...parsed,
      slug,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      createdBy: req.user?.uid || null,
    };
    const docRef = await db.collection("tours").add(data);
    res.status(201).json({ id: docRef.id, ...data });
  } catch (err) {
    console.error("POST /tours error:", err);
    if (err?.issues) return res.status(400).json({ error: "ValidationError", details: err.issues });
    res.status(500).json({ error: "Failed to create tour" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const parsed = TourSchema.partial({ status: true }).parse(req.body);
    const now = new Date();
    if (parsed.title) parsed.slug = toSlug(parsed.title);
    const data = { ...parsed, updatedAt: now.toISOString() };
    await db.collection("tours").doc(req.params.id).set(data, { merge: true });
    const newDoc = await db.collection("tours").doc(req.params.id).get();
    res.json({ id: newDoc.id, ...newDoc.data() });
  } catch (err) {
    console.error("PUT /tours/:id error:", err);
    if (err?.issues) return res.status(400).json({ error: "ValidationError", details: err.issues });
    res.status(500).json({ error: "Failed to update tour" });
  }
});

router.patch("/:id/publish", async (req, res) => {
  try {
    const now = new Date();
    await db.collection("tours").doc(req.params.id).set({ status: "published", updatedAt: now.toISOString() }, { merge: true });
    const newDoc = await db.collection("tours").doc(req.params.id).get();
    res.json({ id: newDoc.id, ...newDoc.data() });
  } catch (err) {
    console.error("PATCH /tours/:id/publish error:", err);
    res.status(500).json({ error: "Failed to publish tour" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.collection("tours").doc(req.params.id).delete();
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /tours/:id error:", err);
    res.status(500).json({ error: "Failed to delete tour" });
  }
});
