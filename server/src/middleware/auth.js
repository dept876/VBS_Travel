import { adminAuth, db } from "../firebaseAdmin.js";

export async function verifyAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Missing Authorization Bearer token" });
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("verifyAuth error:", err);
    res.status(401).json({ error: "Invalid/expired token" });
  }
}

export async function requireAdmin(req, res, next) {
  try {
    const uid = req.user?.uid;
    if (!uid) return res.status(401).json({ error: "Not authenticated" });
    const snap = await db.collection("profiles").doc(uid).get();
    const role = snap.exists ? snap.data().role : null;
    if (role === "admin") return next();
    return res.status(403).json({ error: "Admin only" });
  } catch (err) {
    console.error("requireAdmin error:", err);
    res.status(500).json({ error: "Role check failed" });
  }
}
