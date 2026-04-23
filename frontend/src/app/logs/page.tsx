"use client";

import React, { useEffect, useState } from "react";
import { ScrollShadow } from "@heroui/react";
import { Terminal, Zap } from "lucide-react";
import { translations, Language } from "@/lib/i18n";
import AppHeader from "@/components/AppHeader";

export default function LogsPage() {
  const [lang, setLang] = useState<Language>('es');
  const t = translations[lang];
  const [jobStatus, setJobStatus] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    try {
      const status = sessionStorage.getItem('alignx_job_status');
      if (status) setJobStatus(JSON.parse(status));
      const stored = sessionStorage.getItem('alignx_results');
      if (stored) setResults(JSON.parse(stored));
    } catch {}
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden antialiased text-slate-900">
      <AppHeader
        lang={lang}
        setLang={setLang}
        t={t}
        onOpenSettings={() => {}}
        activeTab="logs"
        setActiveTab={() => {}}
      />

      <main className="flex-1 overflow-hidden p-10 flex flex-col gap-8 bg-[#fdfdfd]">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="p-3 bg-slate-900 rounded-xl">
            <Terminal className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-[22px] font-black tracking-tight text-slate-900">Output de Consola</h2>
            <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mt-1">
              Diagnóstico del último proceso de alineamiento
            </p>
          </div>
        </div>

        <div className="flex-1 bg-slate-950 rounded-xl p-8 border border-white/5 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
            <Zap className="w-24 h-24 text-white" />
          </div>
          <ScrollShadow className="h-full relative z-10">
            <div className="font-mono text-[13px] space-y-3">
              {jobStatus ? (
                <>
                  <div className="flex gap-4">
                    <span className="text-slate-500 min-w-[70px]">[STAGE]</span>
                    <span className="text-green-400 font-bold uppercase">{jobStatus.stage}</span>
                  </div>
                  <div className="flex gap-4">
                    <span className="text-slate-500 min-w-[70px]">[MSG]</span>
                    <span className="text-slate-200">{jobStatus.message}</span>
                  </div>
                  <div className="flex gap-4">
                    <span className="text-slate-500 min-w-[70px]">[STATUS]</span>
                    <span className={`font-black uppercase tracking-widest ${jobStatus.status === 'completed' ? 'text-primary' : jobStatus.status === 'failed' ? 'text-red-400' : 'text-amber-400'}`}>
                      {jobStatus.status}
                    </span>
                  </div>
                  {results.length > 0 && (
                    <div className="flex gap-4 mt-4">
                      <span className="text-slate-500 min-w-[70px]">[OUT]</span>
                      <span className="text-primary font-black">SUCCESS: Generated {results.length} valid mappings.</span>
                    </div>
                  )}
                  {jobStatus.logic_validation && (
                    <div className="flex gap-4">
                      <span className="text-slate-500 min-w-[70px]">[LOGIC]</span>
                      <span className={`font-black ${jobStatus.logic_validation.success ? 'text-green-400' : 'text-amber-400'}`}>
                        {jobStatus.logic_validation.success
                          ? `Consistent ✓ (${jobStatus.logic_validation.reasoner_used?.toUpperCase()})`
                          : `${jobStatus.logic_validation.inconsistent_uris?.length} inconsistencies found`}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex gap-4">
                  <span className="text-slate-500 min-w-[70px]">[INFO]</span>
                  <span className="text-slate-400 italic animate-pulse">No hay datos de sesión. Ejecuta un alineamiento primero.</span>
                </div>
              )}
              <div className="mt-4 border-t border-white/5 pt-4">
                <span className="text-slate-600 italic animate-pulse">▋</span>
              </div>
            </div>
          </ScrollShadow>
        </div>
      </main>
    </div>
  );
}
