/** Normalize API envelopes after axios interceptor (already response.data). */

export function unwrapList(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.users)) return res.users;
  return [];
}

export function unwrapData(res) {
  if (res == null) return null;
  if (Array.isArray(res)) return res;
  if (res.data !== undefined && res.success !== undefined) return res.data;
  if (res.user !== undefined && res.success !== undefined && res.data === undefined) return res;
  return res.data !== undefined ? res.data : res;
}

export function unwrapUser(res) {
  if (!res) return null;
  return res.user || res.data?.user || res.data || res;
}
