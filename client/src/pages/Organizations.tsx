import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Building2, Check, Copy, Loader2, ShieldCheck, UserPlus, Users } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

const roleLabels = { owner: "Propietario", admin: "Administrador", recruiter: "Reclutador", viewer: "Consulta" } as const;

export default function OrganizationsPage() {
  const { user, loading, isAuthenticated, refresh } = useAuth();
  const utils = trpc.useUtils();
  const organizations = trpc.organizations.mine.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const canManage = user?.organization?.role === "owner" || user?.organization?.role === "admin";
  const members = trpc.organizations.members.useQuery(undefined, { enabled: Boolean(canManage), retry: false });
  const invitations = trpc.organizations.invitations.list.useQuery(undefined, { enabled: Boolean(canManage), retry: false });
  const [companyName, setCompanyName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "recruiter" | "viewer">("recruiter");
  const [lastInviteLink, setLastInviteLink] = useState("");

  const createCompany = trpc.organizations.create.useMutation({
    onSuccess: async () => {
      setCompanyName(""); setLegalName("");
      await utils.organizations.mine.invalidate();
      await utils.auth.me.invalidate();
      await refresh();
      toast.success("Empresa creada y seleccionada.");
    },
    onError: error => toast.error(error.message),
  });
  const selectCompany = trpc.organizations.select.useMutation({
    onSuccess: () => window.location.assign("/admin/organizaciones"),
    onError: error => toast.error(error.message),
  });
  const invite = trpc.organizations.invitations.create.useMutation({
    onSuccess: async data => {
      const link = `${window.location.origin}/unirse/${data.token}`;
      setLastInviteLink(link);
      setInviteEmail("");
      await invitations.refetch();
      toast.success("Invitación creada.");
    },
    onError: error => toast.error(error.message),
  });

  if (loading || organizations.isLoading) return <main className="grid min-h-screen place-items-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></main>;
  if (!isAuthenticated) return <main className="grid min-h-screen place-items-center p-6 text-center"><div><ShieldCheck className="mx-auto h-10 w-10 text-primary" /><h1 className="mt-4 font-editorial text-3xl">Inicia sesión para continuar</h1><Link href="/login"><Button className="mt-5">Ingresar</Button></Link></div></main>;

  const content = <section className="mx-auto max-w-6xl space-y-7 p-4 sm:p-8">
    <header><p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">Multiempresa</p><h1 className="mt-2 font-editorial text-4xl">Empresas y equipo.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Cada empresa conserva sus propios expedientes, asignaciones, avisos de privacidad, integrantes y resultados.</p></header>

    <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
      <form className="metric-card space-y-4" onSubmit={(event: FormEvent) => { event.preventDefault(); createCompany.mutate({ name: companyName, legalName: legalName || undefined }); }}>
        <div><Building2 className="h-6 w-6 text-primary" /><h2 className="mt-3 font-editorial text-2xl">Crear otra empresa</h2><p className="mt-1 text-sm text-muted-foreground">El creador queda registrado como propietario.</p></div>
        <div className="space-y-2"><Label htmlFor="company-name">Nombre comercial</Label><Input id="company-name" required minLength={3} value={companyName} onChange={event => setCompanyName(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="legal-name">Razón social, opcional</Label><Input id="legal-name" value={legalName} onChange={event => setLegalName(event.target.value)} /></div>
        <Button className="w-full" disabled={createCompany.isPending}>{createCompany.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Crear empresa</Button>
      </form>

      <article className="metric-card"><div className="flex items-center justify-between"><div><h2 className="font-editorial text-2xl">Mis empresas</h2><p className="mt-1 text-sm text-muted-foreground">Selecciona el espacio que quieres administrar.</p></div><Badge variant="secondary">{organizations.data?.length ?? 0}</Badge></div><div className="mt-5 space-y-3">{organizations.data?.length ? organizations.data.map(organization => {
        const active = user?.organization?.id === organization.id;
        return <div className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${active ? "border-primary bg-teal-50" : "border-border"}`} key={organization.id}><div><div className="flex items-center gap-2"><p className="font-bold">{organization.name}</p>{active && <Badge className="border-0 bg-teal-700 text-white"><Check className="mr-1 h-3 w-3" />Activa</Badge>}</div><p className="mt-1 text-xs text-muted-foreground">{organization.legalName || organization.slug} · {roleLabels[organization.role]}</p></div>{!active && <Button size="sm" variant="outline" disabled={selectCompany.isPending} onClick={() => selectCompany.mutate({ organizationId: organization.id })}>Seleccionar</Button>}</div>;
      }) : <p className="rounded-2xl bg-muted/55 p-5 text-sm text-muted-foreground">Todavía no perteneces a una empresa. Crea la primera para habilitar el panel administrativo.</p>}</div></article>
    </div>

    {canManage && <div className="grid gap-6 lg:grid-cols-2">
      <article className="metric-card"><div className="flex items-center justify-between"><div><Users className="h-6 w-6 text-primary" /><h2 className="mt-3 font-editorial text-2xl">Integrantes</h2></div><Badge variant="secondary">{members.data?.length ?? 0}</Badge></div><div className="mt-5 space-y-3">{members.data?.map(member => <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 p-3" key={member.id}><div><p className="font-bold">{member.name || member.email}</p><p className="text-xs text-muted-foreground">{member.email}</p></div><Badge variant="outline">{roleLabels[member.role]}</Badge></div>)}</div></article>

      <form className="metric-card space-y-4" onSubmit={(event: FormEvent) => { event.preventDefault(); invite.mutate({ email: inviteEmail, role: inviteRole }); }}><div><UserPlus className="h-6 w-6 text-primary" /><h2 className="mt-3 font-editorial text-2xl">Invitar al equipo</h2><p className="mt-1 text-sm text-muted-foreground">El enlace vence en siete días y sólo funciona con el correo indicado.</p></div><div className="space-y-2"><Label htmlFor="invite-email">Correo</Label><Input id="invite-email" type="email" required value={inviteEmail} onChange={event => setInviteEmail(event.target.value)} /></div><div className="space-y-2"><Label>Permiso</Label><Select value={inviteRole} onValueChange={(value: typeof inviteRole) => setInviteRole(value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="admin">Administrador</SelectItem><SelectItem value="recruiter">Reclutador</SelectItem><SelectItem value="viewer">Sólo consulta</SelectItem></SelectContent></Select></div><Button className="w-full" disabled={invite.isPending}>{invite.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Crear invitación</Button>{lastInviteLink && <div className="rounded-2xl bg-teal-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-teal-900">Enlace listo para compartir</p><p className="mt-2 break-all text-xs text-teal-950">{lastInviteLink}</p><Button type="button" size="sm" variant="outline" className="mt-3" onClick={async () => { await navigator.clipboard.writeText(lastInviteLink); toast.success("Enlace copiado."); }}><Copy className="mr-2 h-4 w-4" />Copiar enlace</Button></div>}</form>
    </div>}

    {canManage && <article className="metric-card"><h2 className="font-editorial text-2xl">Invitaciones recientes</h2><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="pb-3">Correo</th><th className="pb-3">Permiso</th><th className="pb-3">Estado</th><th className="pb-3">Vencimiento</th></tr></thead><tbody>{invitations.data?.map(item => <tr className="border-b border-border/60 last:border-0" key={item.id}><td className="py-3 font-semibold">{item.email}</td><td className="py-3">{roleLabels[item.role]}</td><td className="py-3"><Badge variant="outline">{item.status}</Badge></td><td className="py-3 text-muted-foreground">{new Date(item.expiresAt).toLocaleDateString("es-MX")}</td></tr>)}</tbody></table></div></article>}
  </section>;

  return user?.organization ? <DashboardLayout>{content}</DashboardLayout> : <main className="min-h-screen bg-background">{content}</main>;
}

