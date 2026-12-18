import { getAuthState } from "#lib/auth/index.js";
import { browser } from "$app/env";
import { goto } from "$app/navigation";
import { redirect } from "@sveltejs/kit";

const protectedRoutes = ["/upload-file", "/instruction", "/admin"];
const authRoutes = ["/login", "/forgot-password"];

export const load = ({ url }) => {
  if (browser) {
    const { isAuthenticated } = getAuthState();

    const isProtectedRoute = protectedRoutes.some((route) =>
      url.pathname.startsWith(route)
    );

    const isAuthRoute = authRoutes.some((route) =>
      url.pathname.startsWith(route)
    );

    if (isAuthRoute && isAuthenticated && url.searchParams.get("siteAccess") !== "1") {
      throw redirect(307, "/");
    }

    if (isProtectedRoute && !isAuthenticated) {
      goto(`/login?${new URLSearchParams({ redirect: url.pathname + url.search })}`);
      return {};
    }
  }

  return {};
};
