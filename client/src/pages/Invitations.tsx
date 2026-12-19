import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Building2, ClipboardCheck, Loader2, ShieldCheck } from "lucide-react";
import { Link, useRoute } from "wouter";
import { toast } from "sonner";

function InvitationShell({ icon, eyebrow, title, body, children }: { icon: React.ReactNode; eyebrow: string; title: string; body: string; children: React.ReactNode }) {
  return <main className="grid min-h-screen place-items-center bg-[oklch(0.97_0.006_170)] px-4 py-10"><section className="w-full max-w-lg rounded-3xl border border-border/80 bg-card p-7 surface-shadow sm:p-9"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-100 text-primary">{icon}</div><p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</p><h1 className="mt-2 font-editorial text-4xl">{title}</h1><p className="mt-4 text-sm leading-7 text-muted-foreground">{body}</p><div className="mt-7">{children}</div></section></main>;
}

export function OrganizationInvitationPage() {
  const [, params] = useRoute("/unirse/:token");
  const token = params?.token ?? "";
  const { user, loading, isAuthenticated } = useAuth();
  const invitation = trpc.organizations.invitations.inspect.useQuery({ token }, { enabled: token.length >= 20, retry: false });
  const accept = trpc.organizations.invitations.accept.useMutation({ onSuccess: () => { toast.success("Te uniste a la empresa."); window.location.assign("/admin/organizaciones"); }, onError: error => toast.error(error.message) });
  if (invitation.isLoading || loading) return <main className="grid min-h-screen place-items-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></main>;
  if (invitation.isError || !invitation.data) return <InvitationShell icon={<ShieldCheck className="h-6 w-6" />} eyebrow="Invitación" title="Enlace no disponible" body="La invitación no existe, venció o fue reemplazada."><Link href="/"><Button className="w-full">Volver al inicio</Button></Link></InvitationShell>;
  const data = invitation.data;
  return <InvitationShell icon={<Building2 className="h-6 w-6" />} eyebrow="Invitación empresarial" title={`Únete a ${data.organizationName}.`} body={`Te invitaron como ${data.role === "admin" ? "administrador" : data.role === "recruiter" ? "reclutador" : "usuario de consulta"}. El acceso está reservado para ${data.email}.`}>
    {!data.available ? <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-950">Esta invitación ya no está disponible.</div> : !isAuthenticated ? <Link href={`/login?returnTo=${encodeURIComponent(`/unirse/${token}`)}`}><Button className="w-full">Ingresar o crear cuenta</Button></Link> : <div><p className="rounded-2xl bg-muted/60 p-4 text-sm">Sesión actual: <strong>{user?.email}</strong></p><Button className="mt-4 w-full" disabled={accept.isPending} onClick={() => accept.mutate({ token })}>{accept.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Aceptar invitación</Button></div>}
  </InvitationShell>;
}

export function AssessmentInvitationPage() {
  const [, params] = useRoute("/invitacion/:token");
  const token = params?.token ?? "";
  const { user, loading, isAuthenticated } = useAuth();
  const invitation = trpc.organizations.assessmentInvitations.inspect.useQuery({ token }, { enabled: token.length >= 20, retry: false });
  const accept = trpc.organizations.assessmentInvitations.accept.useMutation({ onSuccess: () => { toast.success("Evaluaciones habilitadas."); window.location.assign("/mis-evaluaciones"); }, onError: error => toast.error(error.message) });
  if (invitation.isLoading || loading) return <main className="grid min-h-screen place-items-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></main>;
  if (invitation.isError || !invitation.data) return <InvitationShell icon={<ShieldCheck className="h-6 w-6" />} eyebrow="Evaluación" title="Enlace no disponible" body="La invitación no existe, venció o fue reemplazada."><Link href="/"><Button className="w-full">Volver al inicio</Button></Link></InvitationShell>;
  const data = invitation.data;
  return <InvitationShell icon={<ClipboardCheck className="h-6 w-6" />} eyebrow="Evaluación asignada" title={`Hola, ${data.personName.split(" ")[0]}.`} body={`${data.organizationName} te invita a participar en el proceso “${data.process}”. Antes de comenzar podrás revisar el aviso de privacidad y otorgar o negar tu consentimiento.`}>
    {!data.available && data.status !== "accepted" ? <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-950">Esta invitación ya no está disponible.</div> : !isAuthenticated ? <Link href={`/login?returnTo=${encodeURIComponent(`/invitacion/${token}`)}`}><Button className="w-full">Ingresar o crear cuenta</Button></Link> : <div><p className="rounded-2xl bg-muted/60 p-4 text-sm">Para continuar debes usar <strong>{data.email}</strong>. Sesión actual: <strong>{user?.email}</strong>.</p><Button className="mt-4 w-full" disabled={accept.isPending} onClick={() => accept.mutate({ token })}>{accept.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Aceptar y ver evaluaciones</Button></div>}
  </InvitationShell>;
}

