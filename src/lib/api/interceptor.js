import { authStore } from "#lib/auth/index.js";

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export const fetchWithInterceptor = async (url, options = {}) => {
  const { isPublic = false, isFile = false, fetch: fetchRequest = fetch, ...otherOptions } = options;

  const defaultOptions = {
    headers: {
      ...(!isPublic &&
        localStorage.getItem("token") && {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        }),
    },
  };

  const fetchOptions = {
    ...defaultOptions,
    ...otherOptions,
    headers: {
      ...defaultOptions.headers,
      ...otherOptions.headers,
    },
  };

  try {
    const response = await fetchRequest(url, fetchOptions);

    if (!response?.ok) {
      const isJSON = response.headers
        .get("content-type")
        ?.includes("application/json");

      const errorData = isJSON ? await response?.json() : response;

      if (response.status === 401 && typeof window !== "undefined") {
        if (errorData?.sign_in_required) {
          authStore.clearSession();
          window.location.assign("/login?siteAccess=1");
        } else if (!isPublic) {
          authStore.clearSession();
          window.location.assign("/login");
        }
      }
      return Promise.reject(errorData);
    }

    let res;
    if (isFile) {
      res = await response.blob();
    } else {
      res = await response?.json();
    }

    return res;
  } catch (error) {
    throw error;
  }
};
