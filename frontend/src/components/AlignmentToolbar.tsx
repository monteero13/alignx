"use client";

import React from "react";
import { 
  Button, 
  Switch, 
  Slider, 
  RadioGroup, 
  Radio, 
  Chip
} from "@heroui/react";
import { 
  Play, 
  ShieldCheck, 
  Cpu, 
  Layers, 
  Activity,
  ChevronRight
} from "lucide-react";
import { TranslationObject } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface AlignmentToolbarProps {
  methodology: 'cascaded' | 'ensemble';
  setMethodology: (m: 'cascaded' | 'ensemble') => void;
  validateLogic: boolean;
  setValidateLogic: (v: boolean) => void;
  threshold: number;
  setThreshold: (t: number) => void;
  runAlignment: () => void;
  isAligning: boolean;
  canRun: boolean;
  t: TranslationObject;
}

const AlignmentToolbar = ({
  methodology,
  setMethodology,
  validateLogic,
  setValidateLogic,
  threshold,
  setThreshold,
  runAlignment,
  isAligning,
  canRun,
  t
}: AlignmentToolbarProps) => {
  return (
    <div className="h-16 border-b border-border/40 bg-white/50 backdrop-blur-sm flex items-center px-10 gap-12 sticky top-[72px] z-40">
      {/* METHODOLOGY */}
      <div className="flex items-center gap-4">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.config.pipeline}</span>
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button 
            onClick={() => setMethodology('cascaded')}
            className={cn(
              "px-4 py-1.5 text-[11px] font-black rounded-md transition-all",
              methodology === 'cascaded' 
                ? "bg-white text-slate-900 shadow-sm" 
                : "text-slate-400 hover:text-slate-600"
            )}
          >
            {t.config.cascaded}
          </button>
          <button 
            onClick={() => setMethodology('ensemble')}
            className={cn(
              "px-4 py-1.5 text-[11px] font-black rounded-md transition-all",
              methodology === 'ensemble' 
                ? "bg-white text-slate-900 shadow-sm" 
                : "text-slate-400 hover:text-slate-600"
            )}
          >
            {t.config.ensemble}
          </button>
        </div>
      </div>

      <div className="w-px h-6 bg-slate-200" />

      {/* REASONER */}
      <div className="flex items-center gap-4">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.config.validation}</span>
        <div className="flex items-center gap-3 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg group">
          <ShieldCheck className={cn("w-4 h-4 transition-colors", validateLogic ? "text-primary" : "text-slate-300")} />
          <span className="text-[11px] font-bold text-slate-600">HermiT</span>
          <Switch 
            isSelected={validateLogic} 
            onValueChange={setValidateLogic}
            size="sm" 
            color="primary"
          />
        </div>
      </div>

      <div className="w-px h-6 bg-slate-200" />

      {/* THRESHOLD */}
      <div className="flex items-center gap-6 flex-1 max-w-md">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">{t.config.threshold}</span>
        <div className="flex-1 px-2">
          <Slider 
            step={0.05} 
            maxValue={1} 
            minValue={0} 
            value={threshold}
            onChange={(v) => setThreshold(v as number)}
            color="primary"
            size="sm"
            classNames={{
              filler: "bg-primary",
              thumb: "bg-white border-2 border-primary shadow-md w-4 h-4"
            }}
          />
        </div>
        <div className="min-w-[40px] text-right">
          <span className="text-[12px] font-black text-primary">{(threshold * 100).toFixed(0)}%</span>
        </div>
      </div>

      <div className="flex-1" />

      {/* CORE INFO (Consolidated) */}
      <div className="flex items-center gap-6 text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Core: BERT-M v12</span>
        </div>
      </div>

      <Button 
        onPress={runAlignment}
        isLoading={isAligning}
        disabled={isAligning || !canRun}
        className={cn(
          "h-10 px-8 font-black uppercase text-[11px] tracking-widest rounded-lg transition-all",
          canRun 
            ? "bg-primary text-white shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95" 
            : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
        )}
        startContent={!isAligning && <Play className="w-4 h-4 fill-current" />}
      >
        {t.workspace?.execute || 'Ejecutar'}
      </Button>
    </div>
  );
};

export default AlignmentToolbar;
