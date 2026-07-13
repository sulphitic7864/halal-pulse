import { initializeApp } from "firebase/app";
import {
  getAuth, GoogleAuthProvider, signInWithPopup,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  updateProfile, signOut, onAuthStateChanged,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCSrjhDeAGtWzE2m8g6okf_vB3_B_xEpQM",
  authDomain: "halal-trading-pulse.firebaseapp.com",
  projectId: "halal-trading-pulse",
  storageBucket: "halal-trading-pulse.firebasestorage.app",
  messagingSenderId: "243799796080",
  appId: "1:243799796080:web:8717abb24b6bb8612047b5",
  measurementId: "G-N8BC7785G3",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const googleSignIn = () => signInWithPopup(auth, googleProvider);
export const emailSignIn = (email, pw) => signInWithEmailAndPassword(auth, email, pw);
export const emailSignUp = async (name, email, pw) => {
  const cred = await createUserWithEmailAndPassword(auth, email, pw);
  if (name) await updateProfile(cred.user, { displayName: name });
  return cred;
};
export const logout = () => signOut(auth);
export { onAuthStateChanged };

/* turn Firebase's error codes into short, human messages */
export const authErr = (e) => {
  const c = (e && e.code) || "";
  if (c.includes("email-already-in-use")) return "That email is already registered — log in instead.";
  if (c.includes("invalid-email")) return "That email address looks invalid.";
  if (c.includes("weak-password")) return "Password should be at least 6 characters.";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return "Wrong email or password.";
  if (c.includes("popup-closed") || c.includes("cancelled-popup")) return "Sign-in was cancelled.";
  if (c.includes("operation-not-allowed")) return "This sign-in method isn't enabled in Firebase yet.";
  if (c.includes("network")) return "Network error — check your connection.";
  return (e && e.message) || "Something went wrong. Try again.";
};
