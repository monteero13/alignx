import { Play, Loader2, Settings2, Sparkles } from "lucide-react";
import UploadZone from "./UploadZone";
import { cn } from "@/lib/utils";

import { TranslationObject } from "@/lib/i18n";

interface ControlPanelProps {
  sourceFile: any;
  targetFile: any;
  onFileUpload: (e: any, type: 'source' | 'target') => void;
  methodology: string;
  setMethodology: (m: 'cascaded' | 'ensemble') => void;
  validateLogic: boolean;
  setValidateLogic: (v: boolean) => void;
  threshold: number;
  setThreshold: (t: number) => void;
  runAlignment: () => void;
  isAligning: boolean;
  useMeta: boolean;
  setUseMeta: (v: boolean) => void;
  t: TranslationObject;
}

const ControlPanel = ({
  sourceFile,
  targetFile,
  onFileUpload,
  methodology,
  setMethodology,
  validateLogic,
  setValidateLogic,
  threshold,
  setThreshold,
  runAlignment,
  isAligning,
  useMeta,
  setUseMeta,
  t
}: ControlPanelProps) => {
  return (
    <aside className="w-[420px] border-r border-border/40 bg-card/10 flex flex-col h-full overflow-y-auto shadow-sm backdrop-blur-sm">
      <div className="p-10 flex-1 space-y-12">
        <div className="space-y-6">
          <UploadZone
            label="Ontología Origen"
            description="Subir archivo"
            formats=".owl, .rdf supported"
            onFileUpload={(e) => onFileUpload(e, 'source')}
            selectedFile={sourceFile}
          />
          <UploadZone
            label="Ontología Destino"
            description="Subir archivo"
            formats=".owl, .rdf supported"
            onFileUpload={(e) => onFileUpload(e, 'target')}
            selectedFile={targetFile}
          />
        </div>

        <div className="space-y-10 pt-8 border-t border-border/40">
          <div className="space-y-6">
            <h4 className="text-[11px] font-extrabold tracking-[0.25em] uppercase text-slate-500 flex items-center gap-3">
              <Settings2 className="w-4 h-4 opacity-50" /> {t?.nav?.workspace || 'Parámetros de Motor'}
            </h4>
            
            <div className="space-y-8">
              {/* Methodology Tab-like control */}
              <div className="space-y-3">
                <span className="text-[12px] font-extrabold text-slate-800">Estrategia</span>
                <div className="flex rounded-[14px] border border-border/60 bg-white/50 p-1.5 shadow-sm overflow-hidden">
                  <button
                    onClick={() => setMethodology("cascaded")}
                    className={cn(
                      "flex-1 py-3 text-[12px] font-extrabold rounded-[10px] transition-all",
                      methodology === "cascaded"
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    Cascada
                  </button>
                  <button
                    onClick={() => setMethodology("ensemble")}
                    className={cn(
                      "flex-1 py-3 text-[12px] font-extrabold rounded-[10px] transition-all",
                      methodology === "ensemble"
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    Ensamble
                  </button>
                </div>
              </div>

              {/* Threshold Slider */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-extrabold text-slate-800">Umbral de Similitud</span>
                  <div className="px-3 py-1 bg-primary/5 border border-primary/10 rounded-lg">
                    <span className="text-[12px] font-black text-primary">{(threshold * 100).toFixed(0)}%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full bg-slate-100 appearance-none cursor-pointer accent-primary
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary"
                />
              </div>

              {/* Advanced Switches */}
              <div className="pt-4 space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/40 border border-slate-200/60 group transition-all hover:bg-white/60 hover:shadow-md hover:translate-y-[-1px]">
                  <div className="space-y-1">
                    <span className="text-[12px] font-extrabold text-slate-800">Validación Lógica</span>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">HermiT Reasoner</p>
                  </div>
                  <button
                    onClick={() => setValidateLogic(!validateLogic)}
                    className={cn(
                      "w-10 h-6 rounded-full transition-all relative shadow-inner",
                      validateLogic ? "bg-primary" : "bg-slate-200"
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-transform",
                        validateLogic ? "left-[21px]" : "left-1"
                      )}
                    />
                  </button>
                </div>

                {methodology === "ensemble" && (
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/[0.02] border border-primary/20 group transition-all animate-in slide-in-from-top-4 hover:bg-primary/[0.04] scroll-shadow-md">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-extrabold text-primary">Meta-Analyzer</span>
                        <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
                      </div>
                      <p className="text-[10px] text-primary/60 font-bold uppercase tracking-wider">Optimized Weights</p>
                    </div>
                    <button
                      onClick={() => setUseMeta(!useMeta)}
                      className={cn(
                        "w-10 h-6 rounded-full transition-all relative shadow-inner",
                        useMeta ? "bg-primary" : "bg-slate-200"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-transform",
                          useMeta ? "left-[21px]" : "left-1"
                        )}
                      />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-10 border-t border-border/40 bg-white/40 backdrop-blur-md">
        <button 
          onClick={runAlignment}
          disabled={isAligning || !sourceFile || !targetFile} 
          className={cn(
            "w-full py-4.5 rounded-[20px] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-4 transition-all hover:glow-primary-lg",
            isAligning 
              ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
              : "bg-primary text-primary-foreground shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all"
          )}
        >
          {isAligning ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              PROCESANDO...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 shadow-sm" />
              EJECUTAR ALINEAMIENTO
            </>
          )}
        </button>
      </div>
    </aside>
  );
};

export default ControlPanel;
