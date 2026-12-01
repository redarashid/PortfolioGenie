import { useEffect, useState } from "react";
import {
  getCurrentUser,
  hasAuthToken,
  readAuthUser,
  type AuthUser,
} from "../services/auth.service";

export default function useAuthUser() {
  const [user, setUser] = useState<AuthUser | null>(() =>
    hasAuthToken() ? readAuthUser() : null,
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (!hasAuthToken() || user) return;

    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load account details.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  return { user, error };
}
