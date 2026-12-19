import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithPassword, signUpWithPassword } from "@/lib/supabaseAuth";
import { Loader2, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link } from "wouter";

export default function Login() {
  const returnTo = typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("returnTo") ?? "";
  const safeReturnTo = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      if (mode === "signup") {
        const result = await signUpWithPassword(email.trim(), password, name.trim());
        if (!result.access_token) {
          setMessage("Cuenta creada. Revisa tu correo para confirmar el acceso y después inicia sesión.");
          setMode("login");
          return;
        }
      } else {
        await signInWithPassword(email.trim(), password);
      }
      window.location.href = safeReturnTo;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No fue posible iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen grid place-items-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-border/80 bg-card p-7 surface-shadow sm:p-9">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-100 text-primary"><ShieldCheck className="h-6 w-6" /></div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-primary">Acceso seguro</p>
        <h1 className="mt-2 font-editorial text-4xl">{mode === "login" ? "Ingresa a tu espacio." : "Crea tu cuenta."}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Utiliza el mismo correo registrado por Recursos Humanos para consultar tus evaluaciones.</p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          {mode === "signup" && <div className="space-y-2"><Label htmlFor="name">Nombre</Label><Input id="name" required value={name} onChange={event => setName(event.target.value)} /></div>}
          <div className="space-y-2"><Label htmlFor="email">Correo electrónico</Label><Input id="email" type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="password">Contraseña</Label><Input id="password" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={event => setPassword(event.target.value)} /></div>
          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
          {message && <p className="rounded-xl bg-teal-50 p-3 text-sm text-teal-900">{message}</p>}
          <Button className="w-full" disabled={loading}>{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{mode === "login" ? "Ingresar" : "Crear cuenta"}</Button>
        </form>
        <Button className="mt-3 w-full" variant="ghost" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); setMessage(null); }}>{mode === "login" ? "Necesito crear una cuenta" : "Ya tengo una cuenta"}</Button>
        <Link href="/" className="mt-4 block text-center text-sm font-semibold text-primary hover:underline">← Volver al inicio</Link>
      </section>
    </main>
  );
}

