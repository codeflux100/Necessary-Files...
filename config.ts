import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, GithubAuthProvider, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCS1a5XBwAwufwmv2ozt19roTLreZstuPA",
  authDomain: "studio-6096595705-dde97.firebaseapp.com",
  projectId: "studio-6096595705-dde97",
  storageBucket: "studio-6096595705-dde97.firebasestorage.app",
  messagingSenderId: "557464906676",
  appId: "1:557464906676:web:cb866c796cd42a900620e1"
};

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

if (typeof window !== 'undefined') {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  // SSR placeholder
  app = {} as FirebaseApp;
  auth = {} as Auth;
  db = {} as Firestore;
}

const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

export { auth, db, googleProvider, githubProvider };
