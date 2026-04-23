"use client";

import React, { useState } from 'react';
import { Code2, Terminal, Globe, Send, FileJson } from 'lucide-react';
import { translations, Language } from '@/lib/i18n';
import AppHeader from "@/components/AppHeader";
import AppFooter from "@/components/AppFooter";
import SettingsOverlay, { ReasonerType } from "@/components/SettingsOverlay";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

const ENDPOINTS = [
  {
    method: 'POST',
    path: '/upload',
    desc: 'Upload an ontology file to temporary storage.',
    payload: 'Multipart/form-data: { file: File }',
    response: '{ file_id: string, file_path: string, filename: string }'
  },
  {
    method: 'POST',
    path: '/align',
    desc: 'Trigger a background alignment job.',
    payload: '{ source_path: string, target_path: string, methodology: "cascaded" | "ensemble", threshold: float, validate_logic: bool }',
    response: '{ job_id: string }'
  },
  {
    method: 'GET',
    path: '/status/{job_id}',
    desc: 'Check the real-time status of a job.',
    payload: 'None',
    response: '{ status: "pending" | "processing" | "completed" | "failed", stage: string, message: string, ... }'
  }
];

export default function ApiPage() {
  const [lang, setLang] = useState<Language>('es');
  const t = translations[lang];
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [useMeta, setUseMeta] = useState(false);
  const [reasoner, setReasoner] = useState<ReasonerType>('hermit');
  const [activeTab, setActiveTab] = useState("workspace");

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden antialiased text-slate-900 border border-border shadow-2xl rounded-lg">
      <AppHeader 
        lang={lang} 
        setLang={setLang} 
        t={t} 
        onOpenSettings={() => setIsSettingsOpen(true)} 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Fake Sidebar for consistency */}
        <aside className="w-[300px] border-r border-border bg-white p-8 hidden lg:block">
           <div className="h-6 w-32 bg-slate-50 rounded mb-8 animate-pulse" />
           <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 w-full bg-slate-50/50 rounded-2xl border border-dashed border-slate-100" />
              ))}
           </div>
        </aside>

        <main className="flex-1 overflow-y-auto bg-slate-50/30 p-12 lg:p-20">
          <div className="max-w-4xl mx-auto">
            <header className="mb-12 border-l-4 border-primary pl-6">
              <h1 className="text-3xl font-black tracking-tight text-foreground mb-4 flex items-center gap-4">
                <Code2 className="text-primary w-10 h-10" /> {t.nav.api} Reference
              </h1>
              <p className="text-lg text-muted-foreground">
                Integrate the AlignX core directly into your research pipelines via our RESTful interface.
              </p>
            </header>

            <section className="mb-16">
              <div className="bg-slate-900 text-slate-300 p-6 rounded-xl shadow-lg border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 font-mono">Base URL</span>
                  <Globe className="w-4 h-4 text-primary" />
                </div>
                <code className="text-primary font-mono text-lg select-all">{API_URL === '/api' ? '(This IP)' : API_URL}</code>
              </div>
            </section>

            <div className="space-y-10">
              {ENDPOINTS.map((ep) => (
                <section key={ep.path} className="border-l-4 border-primary pl-8 relative group">
                  <div className="absolute left-[-24px] top-0 w-10 h-10 bg-white border border-border shadow-sm rounded-full flex items-center justify-center transition-transform group-hover:scale-110">
                    <Send className="w-4 h-4 text-primary" />
                  </div>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-black font-mono ${ep.method === 'POST' ? 'bg-primary/10 text-primary' : 'bg-blue-100 text-blue-700'}`}>
                      {ep.method}
                    </span>
                    <code className="text-lg font-bold text-foreground">{ep.path}</code>
                  </div>
                  
                  <p className="text-muted-foreground mb-6 text-[14px] leading-relaxed italic">{ep.desc}</p>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-[10px] font-black uppercase text-slate-400 mb-2 flex items-center gap-2 font-mono">
                        <Terminal className="w-3 h-3" /> Request Schema
                      </h4>
                      <div className="bg-slate-50 border border-border rounded-lg p-3 font-mono text-[11px] text-slate-700 overflow-x-auto whitespace-pre shadow-xs">
                        {ep.payload}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black uppercase text-slate-400 mb-2 flex items-center gap-2 font-mono">
                        <FileJson className="w-3 h-3" /> Response
                      </h4>
                      <div className="bg-white border border-border rounded-lg p-3 font-mono text-[11px] text-primary overflow-x-auto whitespace-pre shadow-xs">
                        {ep.response}
                      </div>
                    </div>
                  </div>
                </section>
              ))}
            </div>

            <section className="mt-16 p-8 bg-primary/5 border border-primary/10 rounded-2xl shadow-sm">
              <h3 className="font-bold text-foreground mb-2 text-[15px]">Institutional Access</h3>
              <p className="text-sm text-muted-foreground">
                For higher rate limits or specialized structural analysis configurations, please consult the technical specifications in our research whitepaper.
              </p>
            </section>
          </div>
        </main>
      </div>

      <AppFooter 
        t={t} 
        sourceFile={null}
        targetFile={null}
        isAligning={false}
        methodology="cascaded"
      />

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
