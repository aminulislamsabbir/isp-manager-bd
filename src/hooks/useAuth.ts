import { useEffect, useState } from "react";
import { User, onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { auth, getIdToken } from "@/lib/firebase";
import { ApiError, authApi } from "@/lib/api";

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

type ProfileStatus = "idle" | "loading" | "found" | "missing" | "error";

export const useAuth = () => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileStatus, setProfileStatus] = useState<ProfileStatus>("idle");

  const signOut = async () => {
    await firebaseSignOut(auth);
    setProfile(null);
    setProfileStatus("idle");
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);

      if (user) {
        setProfileLoading(true);
        setProfileStatus("loading");

        try {
          const token = await user.getIdToken();
          
          const profilePromise = authApi.me(token);
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error("Profile fetch timeout")), 30000)
          );
          
          const data = await Promise.race([profilePromise, timeoutPromise]) as UserProfile;
          setProfile(data);
          setProfileStatus(data ? "found" : "missing");
        } catch (err) {
          console.warn("Auth check error:", err);
          
          // Only sign out if it's explicitly a 401/403 error from the server
          if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
            await signOut();
            return;
          }
          
          if (err instanceof ApiError && err.status === 404) {
            setProfile(null);
            setProfileStatus("missing");
          } else {
            // For other errors (like timeout or 5xx), don't log out yet, just show error state
            setProfile(null);
            setProfileStatus("error");
          }
        } finally {
          setProfileLoading(false);
        }
      } else {
        setProfile(null);
        setProfileStatus("idle");
        setProfileLoading(false);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    try {
      setProfileLoading(true);
      setProfileStatus("loading");
      const token = firebaseUser ? await firebaseUser.getIdToken() : null;
      const data = await authApi.me(token);
      setProfile(data);
      setProfileStatus(data ? "found" : "missing");
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setProfile(null);
        setProfileStatus("missing");
      } else {
        setProfile(null);
        setProfileStatus("error");
      }
    } finally {
      setProfileLoading(false);
    }
  };

  const isSuperAdmin = firebaseUser?.phoneNumber === import.meta.env.VITE_SUPER_ADMIN_PHONE
    || firebaseUser?.email === import.meta.env.VITE_SUPER_ADMIN_EMAIL;

  return {
    user: firebaseUser,
    profile,
    loading: loading || profileLoading,
    profileLoading,
    profileStatus,
    signOut,
    refreshProfile,
    getToken: getIdToken,
    isSuperAdmin,
    isAuthenticated: !!firebaseUser,
    hasProfile: profileStatus === "found",
    needsProfile: profileStatus === "missing",
    hasProfileError: profileStatus === "error",
  };
};
