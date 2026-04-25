import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  ConfirmationResult,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence);

// Setup invisible recaptcha (singleton to avoid duplicate render)
let cachedVerifier: RecaptchaVerifier | null = null;

export function setupRecaptcha(elementId: string): RecaptchaVerifier {
  // If already initialized, reuse it instead of recreating
  if (cachedVerifier) {
    return cachedVerifier;
  }

  cachedVerifier = new RecaptchaVerifier(auth, elementId, {
    size: 'invisible',
  });
  
  return cachedVerifier;
}

// Send OTP to phone number
export async function sendOtp(
  phoneNumber: string,
  recaptchaVerifier: RecaptchaVerifier
): Promise<ConfirmationResult> {
  // Ensure phone number has Bangladesh country code
  const formattedPhone = phoneNumber.startsWith('+88')
    ? phoneNumber
    : `+88${phoneNumber}`;

  const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier);
  return confirmationResult;
}

// Verify OTP code
export async function verifyOtp(
  confirmationResult: ConfirmationResult,
  code: string
) {
  const result = await confirmationResult.confirm(code);
  return result.user;
}

// Get current user's ID token for API calls
export async function getIdToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken(true); // true forces refresh to avoid id-token-expired error
}

// Email/Password Auth
export async function emailSignUp(email: string, password: string) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function emailSignIn(email: string, password: string) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email, {
    url: 'https://ispsolution.vercel.app/login',
    handleCodeInApp: false,
  });
}

export async function logOut() {
  await signOut(auth);
}

export default app;
