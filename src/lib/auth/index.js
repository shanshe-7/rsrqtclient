// src/lib/auth.js
import { browser } from "$app/env";
import { PUBLIC_BASE_URL } from "$app/env/public";
import { writable, get } from "svelte/store";

/** @typedef {{id: number, name?: string, email?: string, role?: "visitor" | "superadmin"}} AuthUser */

// Create the stores with initial values
const createAuthStore = () => {
  /** @type {import("svelte/store").Writable<{user: AuthUser | null, isAuthenticated: boolean}>} */
  const { subscribe, set, update } = writable({
    user: null,
    isAuthenticated: false,
  });

  if (browser) {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      set({
        user: JSON.parse(savedUser),
        isAuthenticated: true,
      });
    }
  }

  function clearSession() {
    set({ user: null, isAuthenticated: false });
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  return {
    subscribe,
    /** @param {{token: string, user: AuthUser}} data */
    login: (data) => {
      const { token, user } = data;

      set({
        user,
        isAuthenticated: true,
      });
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
    },
    refreshRole: async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      const response = await fetch(PUBLIC_BASE_URL + "/protected/me", {
        headers: { Authorization: "Bearer " + token },
      });
      if (!response.ok) throw new Error("Could not check permissions");
      const { role } = await response.json();
      if (role !== "visitor" && role !== "superadmin") return;
      if (localStorage.getItem("token") === token) {
        update((state) => state.user ? { ...state, user: { ...state.user, role } } : state);
      }
      return role;
    },
    clearSession,
    logout: async () => {
      try {
        const response = await fetch(PUBLIC_BASE_URL + "/public/logout", { method: "POST" });
        if (!response.ok) throw new Error("Could not end the site session");
      } catch {
        // The session cookie is HttpOnly. Keep the user signed in if revocation fails.
        return false;
      }
      clearSession();
      window.location.assign("/");
      return true;
    },
  };
};

export const authStore = createAuthStore();

// Helper function to get current auth state
export const getAuthState = () => get(authStore);
