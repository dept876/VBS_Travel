import admin from "firebase-admin";

// Read service account from env (one-line JSON string)
const svc = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (!svc) {
  throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON in environment");
}
const serviceAccount = JSON.parse(svc);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
}

export const db = admin.firestore();
export const bucket = admin.storage().bucket();
export const adminAuth = admin.auth();
