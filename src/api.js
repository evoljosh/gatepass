// One place that talks to the backend.
const API_URL = import.meta.env.VITE_API_URL || "https://gatepass-fwnm.onrender.com/api";

export async function api(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. It may be waking up, please try again in a minute.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // response had no JSON body
  }

  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
  return data;
}
