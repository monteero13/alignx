import { Zap, Shield, Download, Scale } from "lucide-react";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Zap,
    title: "Performance",
    description: "Pipelines en cascada optimizados para ontologías a escala institucional.",
  },
  {
    icon: Shield,
    title: "Consistency",
    description: "Razonamiento OWL integrado para prevenir contradicciones lógicas.",
  },
  {
    icon: Download,
    title: "Export",
    description: "API de Alineamiento OAEI compatible con herramientas externas como MELT.",
  },
];

const MainContent = () => {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden bg-white/50">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-2xl text-center space-y-8 animate-in fade-in zoom-in-95 duration-1000">
        {/* Logo icon */}
        <div className="mx-auto w-20 h-20 rounded-3xl bg-white border border-border flex items-center justify-center shadow-xl shadow-slate-200/50 glow-primary-lg relative group">
          <div className="absolute inset-0 bg-primary/5 rounded-3xl animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
          <Scale className="w-10 h-10 text-primary transition-transform group-hover:scale-110" />
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-black tracking-tight text-foreground sm:text-5xl">
            Workbench de Alineamiento
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed font-medium">
            Integración de ontologías de precisión con validación lógica en tiempo real.
          </p>
        </div>

        {/* Status badge */}
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white border border-border text-[11px] font-black font-mono text-muted-foreground shadow-sm uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse shadow-[0_0_8px_hsl(var(--status-ready))]" />
          Sistema listo <span className="text-border mx-1">|</span> Esperando ontologías
        </div>
      </div>

      {/* Feature cards */}
      <div className="relative z-10 mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl px-4 animate-in slide-in-from-bottom-8 duration-1000 delay-300">
        {features.map((feature, idx) => (
          <div
            key={feature.title}
            className={cn(
              "surface-elevated rounded-2xl p-6 space-y-4 group cursor-default transition-all duration-300 hover:-translate-y-1",
              "border-transparent hover:border-primary/20"
            )}
          >
            <div className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              <feature.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-[13px] font-black text-foreground uppercase tracking-widest">{feature.title}</h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">{feature.description}</p>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};

export default MainContent;
