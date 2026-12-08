import { publicApi } from "#lib/api/index.js";
import { PUBLIC_BASE_URL } from "$app/env/public";

export const load = async ({ url, fetch }) => {
  const page = Number(url.searchParams.get("page")) || 1;
  const response = await publicApi.get(
    `${PUBLIC_BASE_URL}/public/tournaments?page=${page}&limit=10`,
    { fetch }
  );

  return {
    tournaments: response,
  };
};
