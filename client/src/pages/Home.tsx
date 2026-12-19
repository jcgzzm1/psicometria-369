import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import { BRAND_NAME } from "@shared/brand";
import {
  Accessibility,
  BarChart3,
  BrainCircuit,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  Fingerprint,
  Gauge,
  Layers3,
  LockKeyhole,
  Network,
  Save,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  UsersRound,
} from "lucide-react";
import type { ComponentType } from "react";
import { Link } from "wouter";

const isStaticPreview = import.meta.env.MODE === "pages";
type IconType = ComponentType<{ className?: string }>;

const instruments: Array<{ icon: IconType; name: string; construct: string; duration: string; format: string }> = [
  { icon: BrainCircuit, name: "369 Capacidad", construct: "Razonamiento verbal, numérico y lógico para resolver problemas de trabajo.", duration: "28 min", format: "Tres módulos" },
  { icon: Calculator, name: "369 Precisión", construct: "Atención, detección de errores y seguimiento exacto de instrucciones.", duration: "9 min", format: "Selección única" },
  { icon: Network, name: "369 Estilo", construct: "Cinco dimensiones de personalidad laboral descritas sin aprobado o reprobado.", duration: "15 min", format: "Escala Likert" },
  { icon: Target, name: "369 Liderazgo", construct: "Juicio de supervisión, decisiones, coordinación, personas y ética.", duration: "16 min", format: "Situaciones laborales" },
];

const evidenceAreas: Array<{ icon: IconType; title: string; body: string }> = [
  { icon: FileCheck2, title: "Uso y población definidos", body: "Cada instrumento debe documentar qué mide, para quién fue diseñado y qué decisiones puede apoyar." },
  { icon: Gauge, title: "Confiabilidad y precisión", body: "La consistencia de los puntajes se evalúa y reporta antes de convertir resultados en conclusiones." },
  { icon: Scale, title: "Validez y equidad", body: "Las interpretaciones requieren evidencia para el uso previsto y revisión de posibles efectos adversos." },
  { icon: Layers3, title: "Normas trazables", body: "Los percentiles sólo se presentan cuando existe una muestra documentada y pertinente para la población." },
];

const experienceItems: Array<{ icon: IconType; title: string; body: string }> = [
  { icon: ClipboardCheck, title: "Instrucciones antes de comenzar", body: "Propósito, duración, condiciones y tratamiento de datos explicados con lenguaje claro." },
  { icon: Clock3, title: "Progreso y tiempo visibles", body: "Una interfaz enfocada, navegable por teclado y sin sorpresas durante la evaluación." },
  { icon: Save, title: "Guardado y reanudación", body: "Las respuestas se conservan de forma segura para reducir pérdidas por interrupciones técnicas." },
  { icon: BarChart3, title: "Resultados explicables", body: "Puntajes, dimensiones, límites y recomendaciones presentados para revisión profesional." },
];

function BrandMark() {
  return (
    <span className="flex items-center gap-3">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
        <Sparkles className="h-5 w-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-base font-extrabold tracking-tight">{BRAND_NAME}</span>
        <span className="block text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">Psicometría empresarial</span>
      </span>
    </span>
  );
}

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth({ disabled: isStaticPreview });
  const workspacePath = user?.organization ? "/admin" : user?.organizations?.length ? "/admin/organizaciones" : "/mis-evaluaciones";

  const primaryAction = isStaticPreview ? (
    <a href="#instrumentos"><Button size="lg" className="min-h-12 px-6 text-base">Conocer la plataforma</Button></a>
  ) : isAuthenticated ? (
    <Link href={workspacePath}><Button size="lg" className="min-h-12 px-6 text-base">Abrir mi espacio</Button></Link>
  ) : (
    <Button size="lg" className="min-h-12 px-6 text-base" onClick={() => startLogin()}>Solicitar acceso</Button>
  );

  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      {isStaticPreview ? (
        <div className="border-b border-blue-200 bg-blue-50 px-4 py-2.5 text-center text-sm font-semibold text-blue-950">
          Vista pública de avance · el acceso con usuarios y datos se prueba en el entorno funcional de Vercel
        </div>
      ) : null}

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="container flex min-h-20 items-center justify-between gap-6">
          <a href={isStaticPreview ? import.meta.env.BASE_URL : "/"} aria-label={`${BRAND_NAME}, inicio`}><BrandMark /></a>
          <nav className="hidden items-center gap-7 text-sm font-bold text-muted-foreground lg:flex" aria-label="Navegación principal">
            <a className="focus-safe rounded-md transition-colors hover:text-foreground" href="#instrumentos">Instrumentos</a>
            <a className="focus-safe rounded-md transition-colors hover:text-foreground" href="#metodo">Método</a>
            <a className="focus-safe rounded-md transition-colors hover:text-foreground" href="#experiencia">Experiencia</a>
            <a className="focus-safe rounded-md transition-colors hover:text-foreground" href="#gobernanza">Gobernanza</a>
          </nav>
          {!isStaticPreview ? (
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <span className="hidden text-sm text-muted-foreground xl:inline">{user?.name}</span>
                  <Link href={workspacePath}><Button size="sm">Ir a mi espacio</Button></Link>
                  <Button size="sm" variant="ghost" className="hidden sm:inline-flex" onClick={logout}>Salir</Button>
                </>
              ) : <Button size="sm" variant="outline" onClick={() => startLogin()}>Ingresar</Button>}
            </div>
          ) : (
            <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-950">Avance del proyecto</span>
          )}
        </div>
      </header>

      <main>
        <section className="relative border-b border-border/60">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,oklch(0.9_0.055_174/.7),transparent_28rem)]" />
          <div className="container relative grid gap-14 pb-20 pt-16 lg:grid-cols-[1.02fr_.98fr] lg:items-center lg:pb-28 lg:pt-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-2 text-sm font-bold text-teal-950">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />Evaluación laboral responsable
              </p>
              <h1 className="mt-7 max-w-4xl font-editorial text-5xl leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[4.9rem]">
                Comprende el talento.<br /><span className="text-primary">Decide con evidencia.</span>
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-muted-foreground">
                Psicometria 369 reúne instrumentos laborales, administración de evaluaciones y reportes explicables en una experiencia diseñada para selección y desarrollo con revisión humana.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                {primaryAction}
                <a href="#metodo"><Button size="lg" variant="outline" className="min-h-12 px-6 text-base">Revisar el enfoque técnico</Button></a>
              </div>
              <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-muted-foreground" aria-label="Principios de la plataforma">
                {["Propósito definido", "Consentimiento trazable", "Resultados explicables"].map(item => (
                  <span className="inline-flex items-center gap-2" key={item}><CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />{item}</span>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-2xl">
              <div className="surface-shadow overflow-hidden rounded-[2rem] border border-white/80 bg-card/95 p-5 sm:p-7">
                <div className="flex items-start justify-between gap-6 border-b border-border/70 pb-5">
                  <div><p className="text-sm font-bold text-primary">Resumen de evaluación</p><h2 className="mt-1 font-editorial text-3xl">Una lectura clara del proceso.</h2></div>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-teal-100 text-teal-800"><BarChart3 className="h-6 w-6" aria-hidden="true" /></span>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_1.25fr]">
                  <div className="rounded-2xl bg-slate-950 p-5 text-white">
                    <p className="text-sm font-semibold text-slate-300">Proceso</p><p className="mt-2 text-xl font-extrabold">Supervisión operativa</p>
                    <div className="mt-7 flex items-end justify-between gap-4">
                      <div><p className="text-sm text-slate-300">Avance</p><p className="mt-1 text-3xl font-extrabold">75%</p></div>
                      <div className="grid h-16 w-16 place-items-center rounded-full border-[6px] border-teal-300 border-r-slate-700 text-sm font-bold">3/4</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {[
                      ["Razonamiento verbal", "Completada", "bg-teal-100 text-teal-800"],
                      ["Razonamiento numérico", "Completada", "bg-teal-100 text-teal-800"],
                      ["Estilo de trabajo", "Completada", "bg-teal-100 text-teal-800"],
                      ["Competencias", "Pendiente", "bg-amber-100 text-amber-900"],
                    ].map(([name, status, statusClass]) => (
                      <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-background px-4 py-3" key={name}>
                        <span className="text-sm font-bold">{name}</span><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClass}`}>{status}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {[[LockKeyhole, "Acceso por rol"], [Fingerprint, "Consentimiento"], [UsersRound, "Revisión humana"]].map(([Icon, label]) => {
                    const TileIcon = Icon as IconType;
                    return <div className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-3 text-sm font-bold" key={label as string}><TileIcon className="h-4 w-4 text-primary" aria-hidden="true" />{label as string}</div>;
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border/60 bg-card/70">
          <div className="container grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
            {[[FileCheck2, "Uso documentado", "Antes de interpretar"], [Accessibility, "WCAG 2.2", "Accesibilidad objetivo AA"], [ShieldCheck, "Privacidad", "Consentimiento y trazabilidad"], [UsersRound, "Criterio humano", "Sin decisión automática"]].map(([Icon, title, body]) => {
              const TrustIcon = Icon as IconType;
              return <div className="flex items-center gap-3" key={title as string}><span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary text-primary"><TrustIcon className="h-5 w-5" aria-hidden="true" /></span><div><p className="text-sm font-extrabold">{title as string}</p><p className="text-sm text-muted-foreground">{body as string}</p></div></div>;
            })}
          </div>
        </section>

        <section id="instrumentos" className="scroll-mt-24 py-20 lg:py-28">
          <div className="container">
            <div className="grid gap-7 lg:grid-cols-[.72fr_1.28fr] lg:items-end">
              <div><p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary">Catálogo inicial</p><h2 className="mt-4 max-w-xl font-editorial text-4xl leading-tight sm:text-5xl">Instrumentos con alcance explícito.</h2></div>
              <p className="max-w-2xl text-base leading-7 text-muted-foreground lg:justify-self-end">El catálogo reúne nueve instrumentos y tres baterías para puestos operativos, técnicos y mandos medios. Se muestran como versiones piloto; sus resultados requieren revisión profesional y validación con la población objetivo.</p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {instruments.map(instrument => (
                <article className="group rounded-[1.6rem] border border-border/75 bg-card p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-slate-900/5 sm:p-7" key={instrument.name}>
                  <div className="flex items-start justify-between gap-5"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-primary"><instrument.icon className="h-6 w-6" aria-hidden="true" /></span><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-bold text-amber-950">MVP en validación</span></div>
                  <h3 className="mt-6 font-editorial text-3xl">{instrument.name}</h3><p className="mt-3 min-h-14 text-base leading-7 text-muted-foreground">{instrument.construct}</p>
                  <div className="mt-6 flex flex-wrap gap-2 text-sm font-bold text-slate-700"><span className="rounded-full bg-slate-100 px-3 py-1.5">{instrument.duration}</span><span className="rounded-full bg-slate-100 px-3 py-1.5">{instrument.format}</span></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="metodo" className="scroll-mt-24 border-y border-border/70 bg-slate-950 py-20 text-white lg:py-28">
          <div className="container grid gap-12 lg:grid-cols-[.82fr_1.18fr]">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-teal-300">Calidad psicométrica</p><h2 className="mt-4 font-editorial text-4xl leading-tight sm:text-5xl">La confianza se documenta, no se declara.</h2>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-300">Un diseño elegante no convierte un cuestionario en prueba psicométrica. La plataforma separa el funcionamiento del software de la evidencia técnica que debe reunir cada instrumento.</p>
              <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5"><p className="text-sm font-bold text-teal-300">Estado actual</p><p className="mt-2 text-base leading-7 text-slate-200">Flujo y scoring MVP operativos. La validación con población mexicana, confiabilidad, normas y análisis de equidad continúan como requisitos previos a un uso decisorio.</p></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {evidenceAreas.map(area => <article className="rounded-2xl border border-white/10 bg-white/[0.06] p-6" key={area.title}><area.icon className="h-6 w-6 text-teal-300" aria-hidden="true" /><h3 className="mt-5 text-lg font-extrabold">{area.title}</h3><p className="mt-2 text-base leading-7 text-slate-300">{area.body}</p></article>)}
            </div>
          </div>
        </section>

        <section id="experiencia" className="scroll-mt-24 py-20 lg:py-28">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center"><p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary">Experiencia del evaluado</p><h2 className="mt-4 font-editorial text-4xl leading-tight sm:text-5xl">Seriedad también significa claridad.</h2><p className="mt-5 text-base leading-7 text-muted-foreground">La persona sabe qué hará, cuánto tiempo tomará, cómo se guardan sus respuestas y cómo se utilizarán los resultados.</p></div>
            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">{experienceItems.map(item => <article className="rounded-2xl border border-border/75 bg-card p-6" key={item.title}><span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary"><item.icon className="h-5 w-5" aria-hidden="true" /></span><h3 className="mt-5 text-lg font-extrabold">{item.title}</h3><p className="mt-2 text-base leading-7 text-muted-foreground">{item.body}</p></article>)}</div>
          </div>
        </section>

        <section id="gobernanza" className="scroll-mt-24 border-y border-border/70 bg-card py-20 lg:py-24">
          <div className="container grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div><p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary">Gobernanza y privacidad</p><h2 className="mt-4 max-w-xl font-editorial text-4xl leading-tight sm:text-5xl">Tecnología al servicio de decisiones responsables.</h2><p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">Los resultados se protegen como información personal y se presentan como un insumo dentro de un proceso más amplio, nunca como una sentencia sobre la persona.</p></div>
            <div className="grid gap-3">
              {[[LockKeyhole, "Acceso por roles y separación entre administración y evaluación."], [Fingerprint, "Consentimiento asociado a una versión identificable del aviso de privacidad."], [FileCheck2, "Trazabilidad de asignaciones, respuestas, resultados y configuración de scoring."], [UsersRound, "Revisión humana obligatoria antes de cualquier decisión laboral."]].map(([Icon, body]) => {
                const GovernanceIcon = Icon as IconType;
                return <div className="flex gap-4 rounded-2xl border border-border/70 bg-background p-4" key={body as string}><GovernanceIcon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><p className="text-base font-semibold leading-7">{body as string}</p></div>;
              })}
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-28">
          <div className="container">
            <div className="overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-14 lg:py-14">
              <div><p className="text-sm font-extrabold uppercase tracking-[0.16em] text-teal-100">Siguiente paso</p><h2 className="mt-3 max-w-3xl font-editorial text-4xl leading-tight sm:text-5xl">Evalúa el potencial sin perder de vista a la persona.</h2><p className="mt-4 max-w-2xl text-base leading-7 text-teal-50/85">Configura expedientes, asigna instrumentos y revisa resultados con contexto, límites y trazabilidad.</p></div>
              <div className="mt-8 shrink-0 lg:mt-0">
                {isStaticPreview ? <a href="#instrumentos"><Button size="lg" variant="secondary" className="min-h-12 px-6 text-base">Explorar instrumentos</Button></a> : isAuthenticated ? <Link href={workspacePath}><Button size="lg" variant="secondary" className="min-h-12 px-6 text-base">Abrir mi espacio</Button></Link> : <Button size="lg" variant="secondary" className="min-h-12 px-6 text-base" onClick={() => startLogin()}>Ingresar a la plataforma</Button>}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-card">
        <div className="container grid gap-8 py-10 sm:grid-cols-[1fr_auto] sm:items-end">
          <div><BrandMark /><p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">Plataforma de evaluación laboral en desarrollo. Los instrumentos MVP requieren validación técnica antes de utilizarse para decisiones de alto impacto.</p></div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold text-muted-foreground"><a className="focus-safe rounded-md hover:text-foreground" href="#metodo">Método</a><a className="focus-safe rounded-md hover:text-foreground" href="#gobernanza">Privacidad</a><a className="focus-safe rounded-md hover:text-foreground" href="#instrumentos">Instrumentos</a></div>
        </div>
      </footer>
    </div>
  );
}

