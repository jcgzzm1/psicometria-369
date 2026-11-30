const SESSION_KEY = "psicometria-supabase-session";

export type SupabaseSession = {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  expires_in?: number;
  token_type?: string;
  user?: {
    id: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
  };
};

function getConfig() {
  const url = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, "");
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase no está configurado en este despliegue.");
  return { url, key };
}

function saveSession(session: SupabaseSession) {
  const expiresAt = session.expires_at ?? Math.floor(Date.now() / 1000) + (session.expires_in ?? 3600);
  localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, expires_at: expiresAt }));
}

export function getStoredSession(): SupabaseSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) as SupabaseSession : null;
  } catch {
    return null;
  }
}

async function authRequest(path: string, body: Record<string, unknown>, accessToken?: string) {
  const { url, key } = getConfig();
  const response = await fetch(`${url}/auth/v1${path}`, {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof data?.msg === "string" ? data.msg : typeof data?.message === "string" ? data.message : "No fue posible completar el acceso.";
    throw new Error(message);
  }
  return data;
}

export async function signInWithPassword(email: string, password: string) {
  const session = await authRequest("/token?grant_type=password", { email, password }) as SupabaseSession;
  saveSession(session);
  return session;
}

export async function signUpWithPassword(email: string, password: string, name: string) {
  const result = await authRequest("/signup", { email, password, data: { name } }) as SupabaseSession;
  if (result.access_token) saveSession(result);
  return result;
}

export async function getValidAccessToken() {
  const session = getStoredSession();
  if (!session?.access_token) return null;
  const now = Math.floor(Date.now() / 1000);
  if (!session.expires_at || session.expires_at > now + 60 || !session.refresh_token) return session.access_token;
  try {
    const refreshed = await authRequest("/token?grant_type=refresh_token", { refresh_token: session.refresh_token }) as SupabaseSession;
    saveSession(refreshed);
    return refreshed.access_token;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export async function signOutSupabase() {
  const session = getStoredSession();
  try {
    if (session?.access_token) await authRequest("/logout", {}, session.access_token);
  } finally {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function isSupabaseAuthConfigured() {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
}
