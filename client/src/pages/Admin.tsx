import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { AlertCircle, ArrowUpRight, BarChart3, CheckCircle2, ClipboardList, Copy, Loader2, Plus, ShieldCheck, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import { toast } from "sonner";
import { startLogin } from "@/const";
import { BATTERY_CATALOG } from "@shared/enterpriseAssessments";

type MetricProps = { label: string; value: string | number; caption: string; tone?: "teal" | "gold" | "violet" | "slate" };
type Assignment = {
  assignmentId: number;
  status: "assigned" | "in_progress" | "completed" | "expired";
  process: string;
  fullName: string;
  position: string;
  area: string;
  testName: string;
  scorePercent: number | null;
  level: "bajo" | "medio" | "alto" | null;
  recommendation: "seleccion" | "desarrollo" | "alerta" | null;
};

function AdminFrame({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, error, refresh } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (!isAuthenticated) return <div className="min-h-screen grid place-items-center p-6 text-center"><div><ShieldCheck className="mx-auto mb-4 h-10 w-10 text-primary" /><h1 className="font-editorial text-3xl">Acceso protegido</h1><p className="mt-2 max-w-md text-muted-foreground">{error ? "No fue posible recuperar tu sesión en este dominio. Vuelve a iniciar sesión y luego reintenta." : "Inicia sesión en este dominio para consultar catálogo, evaluaciones y resultados."}</p><div className="mt-5 flex justify-center gap-2"><Button onClick={() => startLogin()}>Iniciar sesión</Button>{error && <Button variant="outline" onClick={() => refresh()}>Reintentar</Button>}</div></div></div>;
  if (!user?.organization || user.organization.role === "viewer") return <div className="min-h-screen grid place-items-center p-6 text-center"><div><AlertCircle className="mx-auto mb-4 h-10 w-10 text-amber-600" /><h1 className="font-editorial text-3xl">Selecciona o crea una empresa</h1><p className="mt-2 text-muted-foreground">Necesitas un espacio empresarial con permisos de operación para administrar evaluaciones.</p><div className="mt-5 flex justify-center gap-3"><Link href="/admin/organizaciones"><Button>Gestionar empresas</Button></Link><Link href="/mis-evaluaciones"><Button variant="outline">Mis evaluaciones</Button></Link></div></div></div>;
  return <DashboardLayout>{children}</DashboardLayout>;
}

function useAdminQueryReady() {
  const { user, loading, isAuthenticated } = useAuth();
  return !loading && isAuthenticated && Boolean(user?.organization && user.organization.role !== "viewer");
}

function MetricCard({ label, value, caption, tone = "teal" }: MetricProps) {
  const tones = { teal: "bg-teal-100 text-teal-800", gold: "bg-amber-100 text-amber-800", violet: "bg-violet-100 text-violet-800", slate: "bg-slate-100 text-slate-800" };
  return <div className="metric-card"><div className="flex items-start justify-between gap-3"><p className="text-sm font-medium text-muted-foreground">{label}</p><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>{caption}</span></div><p className="mt-5 font-editorial text-4xl leading-none tracking-tight">{value}</p></div>;
}

function StatusBadge({ status }: { status: Assignment["status"] }) {
  const labels = { assigned: "Asignada", in_progress: "En curso", completed: "Finalizada", expired: "Vencida" };
  const classes = { assigned: "bg-slate-100 text-slate-700", in_progress: "bg-amber-100 text-amber-800", completed: "bg-teal-100 text-teal-800", expired: "bg-rose-100 text-rose-800" };
  return <Badge className={`${classes[status]} border-0 font-medium`}>{labels[status]}</Badge>;
}

function BootCatalogButton() {
  const utils = trpc.useUtils();
  const bootstrap = trpc.psychometrics.catalog.bootstrap.useMutation({
    onSuccess: () => { utils.psychometrics.catalog.list.invalidate(); toast.success("Catálogo inicial disponible."); },
    onError: error => toast.error(error.message),
  });
  return <Button size="sm" variant="outline" onClick={() => bootstrap.mutate()} disabled={bootstrap.isPending}>{bootstrap.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}Cargar catálogo MVP</Button>;
}

export function AdminDashboard() {
  const adminReady = useAdminQueryReady();
  const overview = trpc.psychometrics.dashboard.overview.useQuery(undefined, { retry: false, enabled: adminReady });
  const data = overview.data;
  const [grouping, setGrouping] = useState<"byArea" | "byPosition" | "byProcess">("byArea");
  const groupingData = data?.[grouping] ?? [];
  return <AdminFrame><section className="mx-auto max-w-7xl space-y-7"><header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end"><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">Centro de talento</p><h1 className="mt-2 font-editorial text-4xl tracking-tight sm:text-5xl">Decisiones con contexto.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Observa el avance de evaluaciones y sus resultados como un insumo para la revisión humana.</p></div><div className="flex gap-2"><BootCatalogButton /><Link href="/admin/asignaciones"><Button>Asignar evaluación <ArrowUpRight className="ml-2 h-4 w-4" /></Button></Link></div></header>
    <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-sm text-teal-950"><ShieldCheck className="mr-2 inline h-4 w-4 text-teal-700" /><strong>Regla de uso:</strong> los niveles y recomendaciones no sustituyen entrevista, evidencia de desempeño ni evaluación profesional.</div>
    {overview.isLoading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map(item => <div className="h-36 animate-pulse rounded-2xl bg-muted" key={item} />)}</div> : <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><MetricCard label="Evaluaciones asignadas" value={data?.totals.assigned ?? 0} caption="Total" /><MetricCard label="Finalizadas" value={data?.totals.completed ?? 0} caption="Avance" tone="gold" /><MetricCard label="Índice medio" value={data?.totals.averageScore !== null && data?.totals.averageScore !== undefined ? `${data.totals.averageScore}%` : "—"} caption="Referencia" tone="violet" /><MetricCard label="Resultados altos" value={data?.totals.high ?? 0} caption="Revisión" tone="slate" /></div>
    <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]"><div className="metric-card overflow-hidden"><div className="flex items-center justify-between"><div><h2 className="font-editorial text-2xl">Actividad reciente</h2><p className="mt-1 text-sm text-muted-foreground">Estado por persona y proceso.</p></div><ClipboardList className="h-5 w-5 text-primary" /></div>{data?.recent.length ? <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="pb-3 font-semibold">Persona</th><th className="pb-3 font-semibold">Prueba</th><th className="pb-3 font-semibold">Proceso</th><th className="pb-3 font-semibold">Estado</th><th className="pb-3 text-right font-semibold">Resultado</th></tr></thead><tbody>{data.recent.map((assignment: Assignment) => <tr className="border-b border-border/55 last:border-0" key={assignment.assignmentId}><td className="py-4"><p className="font-bold">{assignment.fullName}</p><p className="text-xs text-muted-foreground">{assignment.position} · {assignment.area}</p></td><td className="py-4 text-muted-foreground">{assignment.testName}</td><td className="py-4 text-muted-foreground">{assignment.process}</td><td className="py-4"><StatusBadge status={assignment.status} /></td><td className="py-4 text-right">{assignment.scorePercent === null ? <span className="text-muted-foreground">Pendiente</span> : <Link href={`/resultados/${assignment.assignmentId}`}><span className="font-bold text-primary underline-offset-4 hover:underline">{assignment.scorePercent}%</span></Link>}</td></tr>)}</tbody></table></div> : <EmptyState icon={<UsersRound className="h-6 w-6" />} title="Aún no hay evaluaciones asignadas" body="Carga el catálogo y crea una persona para iniciar un proceso de evaluación." action={<Link href="/admin/personas"><Button size="sm">Agregar persona</Button></Link>} />}</div>
    <div className="metric-card"><BarChart3 className="h-5 w-5 text-primary" /><div className="mt-4 flex items-center justify-between gap-3"><h2 className="font-editorial text-2xl">Lectura de grupo</h2><Select value={grouping} onValueChange={(value: "byArea" | "byPosition" | "byProcess") => setGrouping(value)}><SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="byArea">Área</SelectItem><SelectItem value="byPosition">Puesto</SelectItem><SelectItem value="byProcess">Proceso</SelectItem></SelectContent></Select></div><p className="mt-2 text-sm leading-6 text-muted-foreground">Compara avance e índice promedio por el criterio seleccionado.</p><div className="mt-6 space-y-3">{groupingData.length ? groupingData.slice(0, 4).map(group => <div key={group.label}><div className="mb-1 flex justify-between text-xs"><span className="font-semibold">{group.label}</span><span className="text-muted-foreground">{group.completed}/{group.total}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${group.total ? (group.completed / group.total) * 100 : 0}%` }} /></div></div>) : <p className="rounded-xl bg-muted/55 p-3 text-sm text-muted-foreground">Sin datos agrupados todavía.</p>}</div></div></div></>}</section></AdminFrame>;
}

function EmptyState({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return <div className="mt-6 rounded-2xl border border-dashed border-border bg-muted/35 p-8 text-center"><div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-card text-primary">{icon}</div><h3 className="mt-4 font-bold">{title}</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{body}</p>{action && <div className="mt-4">{action}</div>}</div>;
}

function QueryErrorState({ title, body, onRetry }: { title: string; body: string; onRetry: () => void }) {
  return <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center"><AlertCircle className="mx-auto h-8 w-8 text-rose-700" /><h3 className="mt-3 font-bold text-rose-950">{title}</h3><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-rose-900">{body}</p><Button className="mt-4" variant="outline" onClick={onRetry}>Reintentar carga</Button></div>;
}

export function AdminPeople() {
  const utils = trpc.useUtils();
  const adminReady = useAdminQueryReady();
  const people = trpc.psychometrics.people.list.useQuery(undefined, { retry: false, enabled: adminReady });
  const [form, setForm] = useState({ fullName: "", email: "", personType: "candidate" as "candidate" | "employee", position: "", area: "" });
  const create = trpc.psychometrics.people.create.useMutation({ onSuccess: () => { utils.psychometrics.people.list.invalidate(); setForm({ fullName: "", email: "", personType: "candidate", position: "", area: "" }); toast.success("Persona registrada."); }, onError: error => toast.error(error.message) });
  return <AdminFrame><section className="mx-auto max-w-7xl space-y-7"><header><p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">Expedientes</p><h1 className="mt-2 font-editorial text-4xl">Personas y trayectoria.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Crea un expediente con los datos mínimos necesarios. La persona vinculada podrá acceder con el mismo correo con el que se registró.</p></header><div className="grid gap-6 lg:grid-cols-[.82fr_1.18fr]"><form className="metric-card space-y-4" onSubmit={event => { event.preventDefault(); create.mutate(form); }}><div><h2 className="font-editorial text-2xl">Nueva persona</h2><p className="mt-1 text-sm text-muted-foreground">Información para asignar evaluaciones.</p></div><Field label="Nombre completo"><Input required value={form.fullName} onChange={event => setForm({ ...form, fullName: event.target.value })} /></Field><Field label="Correo electrónico"><Input required type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></Field><div className="grid grid-cols-2 gap-3"><Field label="Tipo"><Select value={form.personType} onValueChange={(value: "candidate" | "employee") => setForm({ ...form, personType: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="candidate">Candidato</SelectItem><SelectItem value="employee">Colaborador</SelectItem></SelectContent></Select></Field><Field label="Área"><Input required value={form.area} onChange={event => setForm({ ...form, area: event.target.value })} /></Field></div><Field label="Puesto"><Input required value={form.position} onChange={event => setForm({ ...form, position: event.target.value })} /></Field><Button className="w-full" disabled={create.isPending}>{create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Guardar expediente</Button></form><div className="metric-card"><div className="flex items-center justify-between"><div><h2 className="font-editorial text-2xl">Personas registradas</h2><p className="mt-1 text-sm text-muted-foreground">Abre un expediente para revisar el historial completo.</p></div><Badge variant="secondary">{people.data?.length ?? 0}</Badge></div>{people.data?.length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="pb-3">Nombre</th><th className="pb-3">Perfil</th><th className="pb-3">Área</th><th className="pb-3">Tipo</th><th className="pb-3 text-right">Expediente</th></tr></thead><tbody>{people.data.map(person => <tr className="border-b border-border/55 last:border-0" key={person.id}><td className="py-4"><p className="font-bold">{person.fullName}</p><p className="text-xs text-muted-foreground">{person.email}</p></td><td className="py-4">{person.position}</td><td className="py-4">{person.area}</td><td className="py-4"><Badge className="border-0 bg-slate-100 text-slate-700">{person.personType === "candidate" ? "Candidato" : "Colaborador"}</Badge></td><td className="py-4 text-right"><Link href={`/admin/personas/${person.id}`}><Button size="sm" variant="outline">Ver historial</Button></Link></td></tr>)}</tbody></table></div> : <EmptyState icon={<UsersRound className="h-6 w-6" />} title="Sin expedientes aún" body="Registra el primer candidato o colaborador para poder asignar una evaluación." />}</div></div></section></AdminFrame>;
}

export function AdminPersonHistory() {
  const [, params] = useRoute("/admin/personas/:id");
  const personId = Number(params?.id);
  const adminReady = useAdminQueryReady();
  const history = trpc.psychometrics.people.history.useQuery({ personId }, { enabled: adminReady && Boolean(personId), retry: false });
  if (history.isLoading) return <AdminFrame><div className="grid min-h-[60vh] place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div></AdminFrame>;
  if (!history.data) return <AdminFrame><div className="mx-auto max-w-3xl"><EmptyState icon={<AlertCircle className="h-6 w-6" />} title="Expediente no disponible" body="Revisa la persona seleccionada o vuelve al listado." action={<Link href="/admin/personas"><Button size="sm">Volver a personas</Button></Link>} /></div></AdminFrame>;
  const { person, assignments } = history.data;
  return <AdminFrame><section className="mx-auto max-w-6xl space-y-7"><header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end"><div><Link href="/admin/personas" className="text-sm font-bold text-primary hover:underline">← Volver a personas</Link><p className="mt-4 text-sm font-bold uppercase tracking-[0.18em] text-primary">Expediente individual</p><h1 className="mt-2 font-editorial text-4xl">{person.fullName}</h1><p className="mt-2 text-sm text-muted-foreground">{person.position} · {person.area} · {person.email}</p></div><Badge className="border-0 bg-slate-100 text-slate-700">{person.personType === "candidate" ? "Candidato" : "Colaborador"}</Badge></header><div className="grid gap-4 sm:grid-cols-3"><MetricCard label="Asignaciones" value={assignments.length} caption="Histórico" /><MetricCard label="Finalizadas" value={assignments.filter(assignment => assignment.status === "completed").length} caption="Avance" tone="gold" /><MetricCard label="Con consentimiento" value={assignments.filter(assignment => assignment.consentAccepted).length} caption="Trazabilidad" tone="violet" /></div><div className="metric-card"><h2 className="font-editorial text-2xl">Historial de evaluaciones</h2><p className="mt-1 text-sm text-muted-foreground">Sesiones, estado y acceso a reporte desde un solo expediente.</p>{assignments.length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[690px] text-left text-sm"><thead className="border-b text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="pb-3">Prueba</th><th className="pb-3">Proceso</th><th className="pb-3">Estado</th><th className="pb-3">Consentimiento</th><th className="pb-3">Resultado</th><th className="pb-3 text-right">Acción</th></tr></thead><tbody>{assignments.map(assignment => <tr className="border-b border-border/55 last:border-0" key={assignment.assignmentId}><td className="py-4 font-bold">{assignment.testName}</td><td className="py-4 text-muted-foreground">{assignment.process}</td><td className="py-4"><StatusBadge status={assignment.status} /></td><td className="py-4">{assignment.consentAccepted ? <span className="inline-flex items-center gap-1 text-teal-700"><CheckCircle2 className="h-4 w-4" />Aceptado</span> : <span className="text-muted-foreground">Pendiente</span>}</td><td className="py-4">{assignment.scorePercent === null ? "—" : `${assignment.scorePercent}%`}</td><td className="py-4 text-right">{assignment.status === "completed" ? <Link href={`/resultados/${assignment.assignmentId}`}><Button size="sm" variant="outline">Reporte</Button></Link> : <span className="text-xs text-muted-foreground">En proceso</span>}</td></tr>)}</tbody></table></div> : <EmptyState icon={<ClipboardList className="h-6 w-6" />} title="No hay evaluaciones en este expediente" body="Asigna una prueba desde el módulo de operación para iniciar el historial." action={<Link href="/admin/asignaciones"><Button size="sm">Asignar evaluación</Button></Link>} />}</div></section></AdminFrame>;
}

export function AdminAssignments() {
  const utils = trpc.useUtils();
  const adminReady = useAdminQueryReady();
  const people = trpc.psychometrics.people.list.useQuery(undefined, { retry: false, enabled: adminReady });
  const tests = trpc.psychometrics.catalog.list.useQuery(undefined, { retry: false, enabled: adminReady });
  const assignments = trpc.psychometrics.assignments.listAdmin.useQuery(undefined, { retry: false, enabled: adminReady });
  const [personId, setPersonId] = useState("");
  const [testId, setTestId] = useState("");
  const [selection, setSelection] = useState("single");
  const [process, setProcess] = useState("");
  const [lastCandidateInvite, setLastCandidateInvite] = useState("");
  const resetForm = () => { setPersonId(""); setTestId(""); setSelection("single"); setProcess(""); };
  const refreshAssignments = () => {
    void utils.psychometrics.assignments.listAdmin.invalidate();
    void utils.psychometrics.dashboard.overview.invalidate();
  };
  const create = trpc.psychometrics.assignments.create.useMutation({
    onSuccess: data => { setLastCandidateInvite(`${window.location.origin}/invitacion/${data.invitation.token}`); refreshAssignments(); resetForm(); toast.success("Evaluación e invitación creadas."); },
    onError: error => toast.error(error.message),
  });
  const createBattery = trpc.psychometrics.assignments.createBattery.useMutation({
    onSuccess: data => { setLastCandidateInvite(`${window.location.origin}/invitacion/${data.invitation.token}`); refreshAssignments(); resetForm(); toast.success(`${data.count} evaluaciones e invitación creadas.`); },
    onError: error => toast.error(error.message),
  });
  const selectedBattery = BATTERY_CATALOG.find(battery => battery.code === selection);
  const batteryTestIds = selectedBattery?.testCodes
    .map(code => tests.data?.find(test => test.code === code)?.id)
    .filter((id): id is number => typeof id === "number") ?? [];
  const canAssign = Boolean(personId && process && (selection === "single" ? testId : selectedBattery && batteryTestIds.length === selectedBattery.testCodes.length));
  if (people.isLoading || tests.isLoading || assignments.isLoading) return <AdminFrame><div className="mx-auto grid min-h-[50vh] max-w-7xl place-items-center"><div className="text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary" /><p className="mt-3 text-sm text-muted-foreground">Cargando personas, instrumentos y evaluaciones…</p></div></div></AdminFrame>;
  if (people.isError || tests.isError || assignments.isError) return <AdminFrame><section className="mx-auto max-w-4xl"><QueryErrorState title="No se pudieron cargar las evaluaciones" body="La sesión o la conexión necesita reintentarse. No se ha perdido ningún expediente, instrumento o asignación." onRetry={() => { void people.refetch(); void tests.refetch(); void assignments.refetch(); }} /></section></AdminFrame>;
  const submitting = create.isPending || createBattery.isPending;
  return <AdminFrame><section className="mx-auto max-w-7xl space-y-7">
    <header className="flex flex-col justify-between gap-3 md:flex-row md:items-end"><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">Operación</p><h1 className="mt-2 font-editorial text-4xl">Asignar y acompañar.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Asigna un instrumento o una batería completa según el nivel del puesto. Cada sesión conserva avance, consentimiento y resultado.</p></div><BootCatalogButton /></header>
    <div className="grid gap-6 lg:grid-cols-[.82fr_1.18fr]">
      <form className="metric-card space-y-4" onSubmit={event => {
        event.preventDefault();
        if (!canAssign) return;
        if (selection === "single") create.mutate({ personId: Number(personId), testId: Number(testId), process });
        else createBattery.mutate({ personId: Number(personId), testIds: batteryTestIds, process });
      }}>
        <div><h2 className="font-editorial text-2xl">Nueva asignación</h2><p className="mt-1 text-sm text-muted-foreground">Elige una persona y el alcance de evaluación apropiado para el puesto.</p></div>
        <Field label="Persona"><Select value={personId} onValueChange={setPersonId}><SelectTrigger><SelectValue placeholder="Seleccionar persona" /></SelectTrigger><SelectContent>{people.data?.map(person => <SelectItem key={person.id} value={String(person.id)}>{person.fullName} · {person.position}</SelectItem>)}</SelectContent></Select></Field>
        <Field label="Tipo de asignación"><Select value={selection} onValueChange={value => { setSelection(value); setTestId(""); }}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="single">Instrumento individual</SelectItem>{BATTERY_CATALOG.map(battery => <SelectItem key={battery.code} value={battery.code}>{battery.name} · {battery.estimatedMinutes} min</SelectItem>)}</SelectContent></Select></Field>
        {selection === "single" ? <Field label="Instrumento"><Select value={testId} onValueChange={setTestId}><SelectTrigger><SelectValue placeholder="Seleccionar instrumento" /></SelectTrigger><SelectContent>{tests.data?.map(test => <SelectItem key={test.id} value={String(test.id)}>{test.name} · {test.durationMinutes} min</SelectItem>)}</SelectContent></Select></Field> : selectedBattery ? <div className="rounded-2xl bg-teal-50 p-4 text-sm leading-6 text-teal-950"><p className="font-bold">{selectedBattery.name}</p><p className="mt-1">{selectedBattery.description}</p><p className="mt-2 text-xs font-semibold">{selectedBattery.testCodes.length} instrumentos · {selectedBattery.estimatedMinutes} minutos estimados</p></div> : null}
        <Field label="Proceso"><Input required placeholder="Ej. Selección Supervisor de turno" value={process} onChange={event => setProcess(event.target.value)} /></Field>
        {!tests.data?.length && <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Primero carga el catálogo para habilitar los instrumentos.</p>}
        <Button className="w-full" disabled={!canAssign || submitting}>{submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{selection === "single" ? "Asignar evaluación" : "Asignar batería completa"}</Button>
        {lastCandidateInvite && <div className="rounded-2xl bg-teal-50 p-4 text-sm text-teal-950"><p className="font-bold">Invitación lista para la persona evaluada</p><p className="mt-2 break-all text-xs">{lastCandidateInvite}</p><Button type="button" size="sm" variant="outline" className="mt-3" onClick={async () => { await navigator.clipboard.writeText(lastCandidateInvite); toast.success("Enlace copiado."); }}><Copy className="mr-2 h-4 w-4" />Copiar enlace</Button></div>}
      </form>
      <div className="metric-card"><div className="flex items-center justify-between"><div><h2 className="font-editorial text-2xl">Historial de asignaciones</h2><p className="mt-1 text-sm text-muted-foreground">Seguimiento por persona, prueba y proceso.</p></div><Badge variant="secondary">{assignments.data?.length ?? 0}</Badge></div>{assignments.data?.length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="border-b text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="pb-3">Persona</th><th className="pb-3">Evaluación</th><th className="pb-3">Proceso</th><th className="pb-3">Estado</th><th className="pb-3 text-right">Reporte</th></tr></thead><tbody>{assignments.data.map((assignment: Assignment) => <tr className="border-b border-border/55 last:border-0" key={assignment.assignmentId}><td className="py-4"><p className="font-bold">{assignment.fullName}</p><p className="text-xs text-muted-foreground">{assignment.position}</p></td><td className="py-4">{assignment.testName}</td><td className="py-4 text-muted-foreground">{assignment.process}</td><td className="py-4"><StatusBadge status={assignment.status} /></td><td className="py-4 text-right">{assignment.status === "completed" ? <Link href={`/resultados/${assignment.assignmentId}`}><Button size="sm" variant="outline">Ver</Button></Link> : <span className="text-xs text-muted-foreground">Pendiente</span>}</td></tr>)}</tbody></table></div> : <EmptyState icon={<ClipboardList className="h-6 w-6" />} title="Todavía no hay asignaciones" body="Cuando una persona reciba una prueba, aparecerá aquí su estado y acceso al reporte." />}</div>
    </div>
  </section></AdminFrame>;
}

export function AdminInstruments() {
  const utils = trpc.useUtils();
  const adminReady = useAdminQueryReady();
  const tests = trpc.psychometrics.catalog.list.useQuery(undefined, { retry: false, enabled: adminReady });
  const [drafts, setDrafts] = useState<Record<number, { lowMax: number; mediumMax: number }>>({});
  const update = trpc.psychometrics.catalog.updateScoring.useMutation({ onSuccess: () => { utils.psychometrics.catalog.list.invalidate(); toast.success("Configuración actualizada."); }, onError: error => toast.error(error.message) });
  const visibleTests = useMemo(() => tests.data ?? [], [tests.data]);
  if (tests.isLoading) return <AdminFrame><div className="mx-auto grid min-h-[50vh] max-w-6xl place-items-center"><div className="text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary" /><p className="mt-3 text-sm text-muted-foreground">Cargando el catálogo de instrumentos…</p></div></div></AdminFrame>;
  if (tests.isError) return <AdminFrame><section className="mx-auto max-w-4xl"><QueryErrorState title="No se pudo cargar el catálogo" body="Vuelve a iniciar sesión si abriste la plataforma desde otro dominio o reintenta la consulta. El catálogo sigue guardado." onRetry={() => { void tests.refetch(); }} /></section></AdminFrame>;
  return <AdminFrame><section className="mx-auto max-w-6xl space-y-7"><header className="flex flex-col justify-between gap-3 md:flex-row md:items-end"><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">Biblioteca</p><h1 className="mt-2 font-editorial text-4xl">Instrumentos y umbrales.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Catálogo para operativos y mandos medios. Los umbrales son operativos y no equivalen a normas psicométricas hasta completar la validación con la población objetivo.</p></div><BootCatalogButton /></header>{visibleTests.length ? <div className="grid gap-5 md:grid-cols-2">{visibleTests.map(test => { const draft = drafts[test.id] ?? { lowMax: test.scoringConfig.lowMax, mediumMax: test.scoringConfig.mediumMax }; return <article className="metric-card" key={test.id}><div className="flex items-start justify-between gap-3"><div><div className="flex flex-wrap gap-2"><Badge className="border-0 bg-teal-100 text-teal-800">{test.category === "reasoning" ? "Razonamiento" : test.category === "personality" ? "Personalidad" : "Competencias"}</Badge><Badge variant="outline">{test.audience === "mandos_medios" ? "Mandos medios" : test.audience === "operativo" ? "Operativo" : "Todos los niveles"}</Badge><Badge className="border-0 bg-amber-100 text-amber-900">{test.scoringConfig.evidenceStatus === "validated" ? "Validado" : "Piloto"}</Badge></div><h2 className="mt-3 font-editorial text-2xl">{test.name}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{test.scoringConfig.construct ?? test.instructions}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{test.instructions}</p></div><span className="whitespace-nowrap text-sm font-bold text-primary">{test.durationMinutes} min</span></div><div className="mt-5 grid grid-cols-2 gap-3"><Field label="Máximo nivel bajo"><Input type="number" min="0" max="99" value={draft.lowMax} onChange={event => setDrafts({ ...drafts, [test.id]: { ...draft, lowMax: Number(event.target.value) } })} /></Field><Field label="Máximo nivel medio"><Input type="number" min="1" max="100" value={draft.mediumMax} onChange={event => setDrafts({ ...drafts, [test.id]: { ...draft, mediumMax: Number(event.target.value) } })} /></Field></div><p className="mt-4 rounded-xl bg-muted/55 p-3 text-xs leading-5 text-muted-foreground">{test.scoringConfig.mode === "profile" ? "Lectura descriptiva por dimensiones, sin aprobado o reprobado." : `Nivel bajo ≤ ${draft.lowMax} · nivel medio ≤ ${draft.mediumMax} · nivel alto > ${draft.mediumMax}.`} Versión: {test.scoringConfig.version}.</p><Button className="mt-4 w-full" variant="outline" disabled={update.isPending || draft.lowMax >= draft.mediumMax} onClick={() => update.mutate({ testId: test.id, scoringConfig: { ...test.scoringConfig, ...draft } })}>Guardar umbrales</Button></article>; })}</div> : <EmptyState icon={<ClipboardList className="h-6 w-6" />} title="Catálogo no cargado" body="Carga el catálogo empresarial para habilitar instrumentos y baterías de operativos y mandos medios." action={<BootCatalogButton />} />}<PercentileReferenceSettings /><PrivacyConfiguration /></section></AdminFrame>;
}

function PercentileReferenceSettings() {
  const utils = trpc.useUtils();
  const adminReady = useAdminQueryReady();
  const tests = trpc.psychometrics.catalog.list.useQuery(undefined, { retry: false, enabled: adminReady });
  const [drafts, setDrafts] = useState<Record<number, { p25Score: number; p50Score: number; p75Score: number }>>({});
  const update = trpc.psychometrics.catalog.updateScoring.useMutation({ onSuccess: () => { utils.psychometrics.catalog.list.invalidate(); toast.success("Tabla de referencia guardada."); }, onError: error => toast.error(error.message) });
  return <article className="metric-card mt-7"><div><BarChart3 className="h-6 w-6 text-primary" /><h2 className="mt-3 font-editorial text-2xl">Tabla percentilar de referencia</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Configura P25, P50 y P75 únicamente para instrumentos de desempeño o juicio situacional con una muestra documentada y pertinente. Los perfiles de personalidad requieren normas por dimensión y no utilizan un percentil global.</p></div><div className="mt-6 grid gap-4 lg:grid-cols-2">{tests.data?.filter(test => test.scoringConfig.mode !== "profile").map(test => { const base = test.scoringConfig.percentileReference ?? { p25Score: 25, p50Score: 50, p75Score: 75 }; const draft = drafts[test.id] ?? base; const valid = draft.p25Score < draft.p50Score && draft.p50Score < draft.p75Score; return <div className="rounded-2xl border border-border/75 p-4" key={test.id}><div className="flex items-center justify-between gap-3"><p className="font-bold">{test.name}</p><Badge className={test.scoringConfig.percentileReference ? "border-0 bg-teal-100 text-teal-800" : "border-0 bg-slate-100 text-slate-700"}>{test.scoringConfig.percentileReference ? "Con referencia" : "Sin referencia"}</Badge></div><div className="mt-4 grid grid-cols-3 gap-2"><Field label="P25"><Input type="number" min="1" max="98" value={draft.p25Score} onChange={event => setDrafts({ ...drafts, [test.id]: { ...draft, p25Score: Number(event.target.value) } })} /></Field><Field label="P50"><Input type="number" min="2" max="99" value={draft.p50Score} onChange={event => setDrafts({ ...drafts, [test.id]: { ...draft, p50Score: Number(event.target.value) } })} /></Field><Field label="P75"><Input type="number" min="3" max="100" value={draft.p75Score} onChange={event => setDrafts({ ...drafts, [test.id]: { ...draft, p75Score: Number(event.target.value) } })} /></Field></div><Button className="mt-4 w-full" variant="outline" disabled={!valid || update.isPending} onClick={() => update.mutate({ testId: test.id, scoringConfig: { ...test.scoringConfig, percentileReference: draft } })}>Guardar referencia</Button></div>; })}</div></article>;
}

function PrivacyConfiguration() {
  const utils = trpc.useUtils();
  const adminReady = useAdminQueryReady();
  const organization = trpc.psychometrics.organization.get.useQuery(undefined, { retry: false, enabled: adminReady });
  const [form, setForm] = useState({ name: "", legalName: "", address: "", privacyContactEmail: "", privacyChannel: "", privacyNoticeVersion: "lfpdppp-mvp-2026-01" });
  useEffect(() => {
    if (!organization.data) return;
    setForm({
      name: organization.data.name,
      legalName: organization.data.legalName ?? "",
      address: organization.data.address ?? "",
      privacyContactEmail: organization.data.privacyContactEmail ?? "",
      privacyChannel: organization.data.privacyChannel ?? "",
      privacyNoticeVersion: organization.data.privacyNoticeVersion,
    });
  }, [organization.data]);
  const update = trpc.psychometrics.organization.updatePrivacy.useMutation({ onSuccess: () => { utils.psychometrics.organization.get.invalidate(); toast.success("Datos del aviso de privacidad actualizados."); }, onError: error => toast.error(error.message) });
  return <article className="metric-card mt-7"><div className="flex items-start justify-between gap-4"><div><ShieldCheck className="h-6 w-6 text-primary" /><h2 className="mt-3 font-editorial text-2xl">Aviso de privacidad y responsable</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Estos datos se muestran al evaluado antes del consentimiento. Deben corresponder al aviso de privacidad validado por el área legal.</p></div><Badge className={form.legalName && form.address && form.privacyContactEmail && form.privacyChannel ? "border-0 bg-teal-100 text-teal-800" : "border-0 bg-amber-100 text-amber-800"}>{form.legalName && form.address && form.privacyContactEmail && form.privacyChannel ? "Configurado" : "Pendiente"}</Badge></div><form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={event => { event.preventDefault(); update.mutate(form); }}><Field label="Nombre comercial"><Input required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></Field><Field label="Razón social / responsable"><Input required value={form.legalName} onChange={event => setForm({ ...form, legalName: event.target.value })} /></Field><div className="md:col-span-2"><Field label="Domicilio del responsable"><Input required value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} /></Field></div><Field label="Correo de privacidad"><Input required type="email" value={form.privacyContactEmail} onChange={event => setForm({ ...form, privacyContactEmail: event.target.value })} /></Field><Field label="Canal para derechos ARCO, limitación y revocación"><Input required placeholder="Ej. https://empresa.mx/privacidad o mesa de ayuda" value={form.privacyChannel} onChange={event => setForm({ ...form, privacyChannel: event.target.value })} /></Field><Field label="Versión del aviso"><Input required value={form.privacyNoticeVersion} onChange={event => setForm({ ...form, privacyNoticeVersion: event.target.value })} /></Field><div className="flex items-end"><Button className="w-full" disabled={update.isPending}>{update.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Guardar datos del aviso</Button></div></form></article>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div className="space-y-2"><Label className="text-sm font-bold">{label}</Label>{children}</div>; }

