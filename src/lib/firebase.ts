import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';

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

// Setup invisible recaptcha (singleton to avoid duplicate render)
let cachedVerifier: RecaptchaVerifier | null = null;

export function setupRecaptcha(elementId: string): RecaptchaVerifier {
  // Clear existing if any
  if (cachedVerifier) {
    try {
      cachedVerifier.clear();
    } catch (e) {
      console.error("Error clearing recaptcha:", e);
    }
  }
  
  // Clean the container manually to be extra safe
  const container = document.getElementById(elementId);
  if (container) {
    container.innerHTML = "";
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
  return user.getIdToken();
}

export default app;
