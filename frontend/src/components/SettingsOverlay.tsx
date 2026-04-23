"use client";
import React from 'react';
import { X, Settings, Brain, BarChart3, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { TranslationObject } from "@/lib/i18n";

export type ReasonerType = "hermit" | "pellet";

interface SettingsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationObject;
  useMeta: boolean;
  setUseMeta: (v: boolean) => void;
  reasoner: ReasonerType;
  setReasoner: (v: ReasonerType) => void;
}

interface ReasonerOption {
  id: ReasonerType;
  label: string;
  version: string;
  description: string;
}

const REASONERS: ReasonerOption[] = [
  {
    id: "hermit",
    label: "HermiT",
    version: "1.4",
    description: "OWL DL · Tableau algorithm",
  },
  {
    id: "pellet",
    label: "Pellet",
    version: "2.3",
    description: "OWL DL · Rules + DL-Safe",
  },
];

const SettingsOverlay = ({
  isOpen,
  onClose,
  t,
  useMeta,
  setUseMeta,
  reasoner,
  setReasoner,
}: SettingsOverlayProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-border overflow-hidden animate-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Settings className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-foreground">{t.settings.title}</h2>
              <p className="text-[11px] text-muted-foreground">{t.settings.description}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Reasoner Selector */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[12px] font-bold text-foreground">
              <Brain className="w-4 h-4 text-primary/60" />
              {t.settings.reasoner}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {REASONERS.map((r) => {
                const isActive = reasoner === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setReasoner(r.id)}
                    className={cn(
                      "px-3 py-3 rounded-lg border-2 text-left transition-all",
                      isActive
                        ? "border-primary bg-primary/5"
                        : "border-border bg-slate-50 hover:border-slate-300"
                    )}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <div className={cn("text-[13px] font-bold", isActive ? "text-foreground" : "text-muted-foreground")}>
                          {r.label} <span className="font-normal text-[11px] opacity-70">{r.version}</span>
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">{r.description}</div>
                      </div>
                      {isActive && <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Meta Analyzer Toggle */}
          <div className="p-4 rounded-xl border border-border bg-slate-50/50 flex items-center justify-between gap-4">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-lg bg-white border border-border flex items-center justify-center shrink-0 shadow-sm">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="text-[13px] font-bold text-foreground">{t.settings.meta}</h4>
                <p className="text-[11px] text-muted-foreground leading-tight">{t.settings.meta_desc}</p>
              </div>
            </div>
            <button
              onClick={() => setUseMeta(!useMeta)}
              className={cn(
                "relative w-10 h-[22px] rounded-full transition-all shrink-0",
                useMeta ? "bg-primary" : "bg-slate-200"
              )}
            >
              <span className={cn(
                "absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-sm transition-transform",
                useMeta ? "left-[21px]" : "left-[3px]"
              )} />
            </button>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50/80 border-t border-border flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-foreground text-background rounded-lg text-[12px] font-bold hover:opacity-90 transition-opacity"
          >
            {t.settings.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsOverlay;
