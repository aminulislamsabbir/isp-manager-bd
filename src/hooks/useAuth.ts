import { useEffect, useState } from "react";
import { User, onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { auth, getIdToken } from "@/lib/firebase";
import { authApi } from "@/lib/api";

interface UserProfile {
  id: string;
  phone: string;
  fullName: string | null;
  ispName: string | null;
  role: "admin" | "user";
  ispSettings: {
    slug: string;
    businessName: string;
  } | null;
}

export const useAuth = () => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);

      if (user) {
        // Try to load profile from backend
        setProfileLoading(true);
        try {
          const token = await user.getIdToken();
          const data = await authApi.me(token);
          setProfile(data);
        } catch (err) {
          // Profile not found — user needs to register
          console.warn("Failed to load profile (User might be new or API is unreachable):", err);
          setProfile(null);
        } finally {
          setProfileLoading(false);
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signOut = async () => {
    await firebaseSignOut(auth);
    setProfile(null);
  };

  const refreshProfile = async () => {
    try {
      const token = firebaseUser ? await firebaseUser.getIdToken() : null;
      const data = await authApi.me(token);
      setProfile(data);
    } catch {
      setProfile(null);
    }
  };

  const isSuperAdmin = firebaseUser?.phoneNumber === import.meta.env.VITE_SUPER_ADMIN_PHONE
    || firebaseUser?.email === import.meta.env.VITE_SUPER_ADMIN_EMAIL;

  return {
    user: firebaseUser,
    profile,
    loading,
    profileLoading,
    signOut,
    refreshProfile,
    getToken: getIdToken,
    isSuperAdmin,
    isAuthenticated: !!firebaseUser,
    hasProfile: !!profile,
  };
};
