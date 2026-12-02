import admin from "firebase-admin";
import ApiError from "../utils/ApiError.js";

export const isFirebaseAdminConfigured = () =>
  Boolean(
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      (process.env.FIREBASE_PROJECT_ID &&
        process.env.FIREBASE_CLIENT_EMAIL &&
        process.env.FIREBASE_PRIVATE_KEY)
  );

const getFirebaseApp = () => {
  if (admin.apps.length > 0) return admin.app();

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return admin.initializeApp({ credential: admin.credential.applicationDefault() });
  }

  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
    });
  }

  return null;
};

export const verifyFirebaseIdToken = async (idToken) => {
  if (!isFirebaseAdminConfigured()) {
    throw new ApiError(503, "Firebase OAuth is not configured on this server");
  }
  const app = getFirebaseApp();
  try {
    return await app.auth().verifyIdToken(idToken);
  } catch {
    throw new ApiError(401, "Invalid or expired OAuth token");
  }
};
