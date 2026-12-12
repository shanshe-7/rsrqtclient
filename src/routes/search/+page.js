import { PUBLIC_BASE_URL } from "$app/env/public";
import { publicApi } from "#lib/api/index.js";

export async function load({ url, fetch }) {
  const query = (url.searchParams.get("q") ?? "").trim();
  const requestedPage = Number(url.searchParams.get("page") ?? 1);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 && requestedPage <= 2_147_483_647
    ? requestedPage
    : 1;
  const length = [...query].length;
  if (length < 3 || length > 120) return { query, page, results: null, failed: false };

  const params = new URLSearchParams({ q: query, page: String(page) });
  try {
    const results = await publicApi.get(PUBLIC_BASE_URL + "/public/questions/search?" + params, { fetch });
    return { query, page, results, failed: false };
  } catch {
    return { query, page, results: null, failed: true };
  }
}
