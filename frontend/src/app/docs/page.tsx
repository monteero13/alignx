"use client";

import React, { useState } from 'react';
import { Zap, Scale, CheckCircle2, ChevronRight } from 'lucide-react';
import { translations, Language } from '@/lib/i18n';
import AppHeader from "@/components/AppHeader";
import SettingsOverlay, { ReasonerType } from "@/components/SettingsOverlay";

export default function DocsPage() {
  const [lang, setLang] = useState<Language>('es');
  const t = translations[lang];
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [useMeta, setUseMeta] = useState(false);
  const [reasoner, setReasoner] = useState<ReasonerType>('hermit');
  const [activeTab, setActiveTab] = useState("workspace");

  return (
    <div className="flex flex-col h-screen bg-background text-slate-900">
      {/* Shared Header */}
      <AppHeader 
        lang={lang} 
        setLang={setLang} 
        t={t} 
        onOpenSettings={() => {}} 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Content Area */}
      <div className="flex-1 overflow-auto bg-slate-50/50">
        <main className="max-w-4xl mx-auto px-6 py-12">
          <header className="mb-12 border-l-4 border-primary pl-6">
            <h1 className="text-3xl font-black tracking-tight text-foreground mb-2 flex items-center gap-3">
               {t.nav.docs}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              AlignX is a hybrid ontology alignment framework designed for high-precision institutional data integration systems.
            </p>
          </header>

          <div className="grid gap-12">
            <section>
              <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-foreground">
                <Zap className="text-primary w-5 h-5 fill-current" /> Dual-Architecture Methodology
              </h2>
              <div className="space-y-6 text-muted-foreground leading-relaxed">
                <p className="text-[14px]">
                  AlignX allows researchers to choose between two primary orchestration strategies depending on the scale and complexity of the ontologies:
                </p>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-6 bg-white border border-border rounded-xl shadow-sm hover:border-primary/30 transition-all">
                    <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">
                       {t.config.cascaded} Pipeline
                    </h3>
                    <p className="text-[13px] mb-4">Optimized for <strong>Large-Scale</strong> ontologies. It filters obvious matches through lexical heuristics before passing residuals to expensive semantic models.</p>
                    <ul className="text-[11px] font-mono space-y-1.5 text-muted-foreground font-bold">
                      <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> LOWER LATENCY</li>
                      <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> RESOURCE EFFICIENT</li>
                    </ul>
                  </div>
                  <div className="p-6 bg-white border border-border rounded-xl shadow-sm hover:border-primary/30 transition-all">
                    <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">
                       {t.config.ensemble} Weighted
                    </h3>
                    <p className="text-[13px] mb-4">Optimized for <strong>Maximum Precision</strong>. It runs all mappers in parallel and calculates a weighted consensus for every node pair.</p>
                    <ul className="text-[11px] font-mono space-y-1.5 text-muted-foreground font-bold">
                      <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-orange-400" /> HIGHEST ACCURACY</li>
                      <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-orange-400" /> HYBRID CONSENSUS</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section className="p-8 bg-slate-900 text-white rounded-2xl shadow-xl overflow-hidden relative border border-slate-800">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <CheckCircle2 className="w-32 h-32" />
              </div>
              <h2 className="text-xl font-bold mb-4">{t.workspace.reasoner_info.split(':')[0]} Validation</h2>
              <p className="text-slate-400 mb-6 text-sm leading-relaxed">
                AlignX is one of the few open-source tools integrating **HermiT Reasoner** directly into the UX. Every alignment can be automatically verified for logical consistency (unsatisfiable classes).
              </p>
              <ul className="space-y-3 font-mono text-[11px] font-bold tracking-tight">
                {['Contradictory disjointness', 'Transitive errors', 'Hierarchy coherence'].map((item) => (
                  <li key={item} className="flex items-center gap-2 group transition-all">
                    <CheckCircle2 className="w-4 h-4 text-primary group-hover:scale-110" /> 
                    <span className="uppercase">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-6 text-foreground">Quick Start Guide</h2>
              <div className="bg-white border border-border rounded-xl divide-y divide-border/50">
                {[
                  { step: '01', title: 'Upload Ontologies', desc: 'Select two .owl or .rdf files in the dashboard.' },
                  { step: '02', title: 'Select Strategy', desc: 'Choose "Cascaded" for speed or "Ensemble" for maximum precision.' },
                  { step: '03', title: 'Verify Results', desc: 'Use the interactive table to inspect score affinities.' },
                  { step: '04', title: 'Export', desc: 'Download standard OAEI-compatible RDF/XML reports.' },
                ].map((item) => (
                  <div key={item.step} className="p-5 flex gap-6 hover:bg-slate-50 transition-colors group">
                    <span className="text-2xl font-black text-slate-200 group-hover:text-primary/20 transition-colors font-mono">{item.step}</span>
                    <div>
                      <h4 className="font-bold text-foreground group-hover:text-primary transition-colors text-[14px]">{item.title}</h4>
                      <p className="text-[12px] text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Standard Footer */}
      <div className="h-6 border-t border-border bg-toolbar px-4 flex items-center justify-between text-[10px] font-mono font-bold text-muted-foreground shadow-sm">
        <span>{t.footer.copyright}</span>
        <span>{t.footer.version_tag}</span>
      </div>

      {/* Setting Overlay for Consistency */}
      <SettingsOverlay
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        t={t}
        useMeta={useMeta}
        setUseMeta={setUseMeta}
        reasoner={reasoner}
        setReasoner={setReasoner}
      />
    </div>
  );
}
