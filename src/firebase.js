import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, where, orderBy } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
  messagingSenderId: import.meta.env.VITE_FIREBASE_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasFirebaseConfig = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.messagingSenderId &&
  firebaseConfig.appId
);

export const isFirebaseConfigured = hasFirebaseConfig;
const app = hasFirebaseConfig ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
const googleProvider = app ? new GoogleAuthProvider() : null;

const missingConfigError = () => Promise.reject(new Error("Firebase is not configured for this local preview."));

export const signInWithGoogle = () => auth ? signInWithPopup(auth, googleProvider) : missingConfigError();
export const signInWithEmail = (email, password) => auth ? signInWithEmailAndPassword(auth, email, password) : missingConfigError();
export const registerWithEmail = (email, password) => auth ? createUserWithEmailAndPassword(auth, email, password) : missingConfigError();
export const sendPasswordReset = (email) => auth ? sendPasswordResetEmail(auth, email) : missingConfigError();
export const logOut = () => auth ? signOut(auth) : Promise.resolve();
export const onAuthChange = (cb) => {
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
};

export const saveLiveMatch = (match) => {
  try { localStorage.setItem("cricscan_live", JSON.stringify(match)); } catch {}
};
export const getLiveMatch = () => {
  try {
    const s = localStorage.getItem("cricscan_live");
    if (!s) return null;
    const p = JSON.parse(s);
    if (p && !p.ended && p.teams?.length === 2 && p.striker && p.currentBowler) return p;
    localStorage.removeItem("cricscan_live");
  } catch { localStorage.removeItem("cricscan_live"); }
  return null;
};
export const clearLiveMatch = () => { try { localStorage.removeItem("cricscan_live"); } catch {} };

export const saveMatch = async (record, userId, userEmail) => {
  try {
    const prev = JSON.parse(localStorage.getItem("cricscan_history") || "[]");
    prev.push(record);
    localStorage.setItem("cricscan_history", JSON.stringify(prev));
  } catch {}
  if (db && userId) {
    try {
      await addDoc(collection(db, "matches"), { ...record, userId, userEmail, createdAt: new Date().toISOString() });
    } catch (e) { console.log("Firestore save failed, saved locally", e); }
  }
};

export const getMatchHistory = async (userId) => {
  let local = [];
  try { local = JSON.parse(localStorage.getItem("cricscan_history") || "[]").reverse(); } catch {}
  if (!db || !userId) return local;
  try {
    const q = query(collection(db, "matches"), where("userId", "==", userId), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const cloud = snap.docs.map(d => ({ ...d.data(), firestoreId: d.id }));
    const cloudIds = new Set(cloud.map(r => String(r.id)));
    const localOnly = local.filter(r => !cloudIds.has(String(r.id)));
    return [...cloud, ...localOnly];
  } catch (e) {
    return local;
  }
};

export const deleteMatch = async (id, firestoreId) => {
  try {
    const prev = JSON.parse(localStorage.getItem("cricscan_history") || "[]");
    localStorage.setItem("cricscan_history", JSON.stringify(prev.filter(r => r.id !== id)));
  } catch {}
  if (db && firestoreId) {
    try { await deleteDoc(doc(db, "matches", firestoreId)); } catch {}
  }
};
