"use client";

import React from "react";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { TranslationObject } from "@/lib/i18n";

interface AppFooterProps {
  t: TranslationObject;
  sourceFile: any;
  targetFile: any;
  isAligning: boolean;
  methodology: string;
}

const AppFooter = ({ t, sourceFile, targetFile, isAligning, methodology }: AppFooterProps) => {
  const fileCount = [sourceFile, targetFile].filter(Boolean).length;
  
  return (
    <footer className="h-16 bg-slate-50 border-t border-border px-10 flex items-center justify-between select-none">
      <div className="flex items-center gap-8 text-[12px] font-bold text-slate-500">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-2 h-2 rounded-full",
            fileCount === 2 ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" : "bg-slate-300"
          )} />
          <span className="uppercase tracking-wider">
            {fileCount} {t.footer && 'files_loaded' in t.footer ? (t.footer as any).files_loaded : 'archivos cargados'}
          </span>
        </div>
        
        <div className="h-4 w-px bg-slate-200" />
        
        <div className="flex items-center gap-3">
          <Activity className="w-4 h-4 opacity-40" />
          <span className="uppercase tracking-wider">
            {t.config?.reasoner || 'Reasoner'}: <span className="text-slate-900 ml-1">HermiT / BERT-M</span>
          </span>
        </div>

        <div className="h-4 w-px bg-slate-200" />
        
        <div className="flex items-center gap-3">
          <span className="uppercase tracking-wider opacity-60">Engine:</span>
          <span className="text-slate-900 uppercase font-black tracking-widest">{methodology}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-8">
        <div className="flex flex-col items-end gap-0.5 mr-4 overflow-hidden">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">AlignX Research Tools © 2026</span>
          <span className="text-[9px] font-mono text-slate-300 uppercase tracking-tighter leading-none">Ecosistema Khaos Research</span>
        </div>
      </div>
    </footer>
  );
};

export default AppFooter;
