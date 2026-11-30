const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function getErrorMessage(payload, status) {
  const message = payload?.message;
  if (Array.isArray(message)) return message.join(", ");
  if (typeof message === "string" && message.trim()) return message;
  return `Permintaan gagal (HTTP ${status}).`;
}

export async function apiRequest(path, { token, method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      signal,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(`Tidak dapat terhubung ke server TemPark di ${API_BASE}. Pastikan backend berjalan.`);
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }
  if (!response.ok) throw new Error(getErrorMessage(payload, response.status));
  return payload;
}

export async function downloadCsv(path, token) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}`, Accept: "text/csv" },
    });
  } catch {
    throw new Error(`Tidak dapat menghubungi server TemPark di ${API_BASE}.`);
  }

  if (!response.ok) {
    const text = await response.text();
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
    throw new Error(getErrorMessage(payload, response.status));
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `laporan-parkir-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
