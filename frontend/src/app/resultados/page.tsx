"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ScrollShadow, Table, TableHeader, TableColumn,
  TableBody, TableRow, TableCell, Button, Progress, Chip
} from "@heroui/react";
import { CheckCircle2, ArrowRight, Download } from "lucide-react";
import { translations, Language } from "@/lib/i18n";
import AppHeader from "@/components/AppHeader";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export default function ResultadosPage() {
  const [lang, setLang] = useState<Language>('es');
  const t = translations[lang];
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const router = useRouter();

  // Read persisted results from the main alignment page
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('alignx_results');
      if (stored) setResults(JSON.parse(stored));
      const id = sessionStorage.getItem('alignx_job_id');
      if (id) setJobId(id);
    } catch {}
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden antialiased text-slate-900">
      <AppHeader
        lang={lang}
        setLang={setLang}
        t={t}
        onOpenSettings={() => setIsSettingsOpen(false)}
        activeTab="resultados"
        setActiveTab={() => {}}
      />

      <main className="flex-1 overflow-y-auto bg-[#fdfdfd]">
        <ScrollShadow className="h-full p-10">
          <div className="max-w-6xl mx-auto space-y-10">

            {/* Header row */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-slate-100 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-slate-900" />
                </div>
                <div>
                  <h2 className="text-[22px] font-black tracking-tight text-slate-900">
                    {t.workspace.results_title}
                  </h2>
                  <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    {results.length} {t.workspace.results_title !== "Results" ? "Identificadas" : "found"} · BERT-M Mapper
                  </p>
                </div>
              </div>

              {/* Download buttons */}
              {jobId && (
                <div className="flex items-center gap-2">
                  {["rdf", "ttl", "owl", "json"].map((fmt) => (
                    <a
                      key={fmt}
                      href={`${API_URL}/download/${jobId}/${fmt}`}
                      download
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-black uppercase tracking-wider text-slate-600 transition-colors"
                    >
                      <Download className="w-3 h-3" />
                      {fmt.toUpperCase()}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Empty state */}
            {results.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-[14px] font-bold text-slate-400">{t.workspace.no_data}</p>
                <button
                  onClick={() => router.push('/')}
                  className="text-[12px] font-black text-primary hover:text-primary/80 transition-colors underline underline-offset-2"
                >
                  ← Volver al workspace
                </button>
              </div>
            )}

            {/* Results table */}
            {results.length > 0 && (
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                <Table
                  aria-label="Alignment results"
                  removeWrapper
                  classNames={{
                    th: "bg-slate-50 text-slate-500 font-black h-12 uppercase text-[10px] tracking-[0.2em] border-b border-slate-100",
                    td: "py-5 font-bold text-slate-700 border-b border-slate-50 text-[13px]"
                  }}
                >
                  <TableHeader>
                    <TableColumn width={300}>ENTIDAD (SOURCE)</TableColumn>
                    <TableColumn align="center">MAPEO</TableColumn>
                    <TableColumn width={300}>ENTIDAD (TARGET)</TableColumn>
                    <TableColumn align="end">CONFIANZA</TableColumn>
                  </TableHeader>
                  <TableBody>
                    {results.map((res: any, i: number) => (
                      <TableRow key={i} className="hover:bg-slate-50 transition-colors">
                        <TableCell className="text-primary font-black">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[14px] leading-tight">
                              {res.src_label ?? res.subject?.split('#').pop() ?? res.src_uri?.split('#').pop() ?? '—'}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400 opacity-60 truncate max-w-[280px]">
                              {res.src_uri ?? res.subject ?? '—'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-2">
                            <ArrowRight className="w-3 h-3 text-slate-400" />
                            <Chip size="sm" variant="flat" className="font-black text-[9px] uppercase px-2 h-5 bg-slate-100 text-slate-500 rounded-md">
                              Equivalencia
                            </Chip>
                            <ArrowRight className="w-3 h-3 text-slate-400" />
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-900 font-bold">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[14px] leading-tight">
                              {res.tgt_label ?? res.object?.split('#').pop() ?? res.tgt_uri?.split('#').pop() ?? '—'}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400 opacity-60 truncate max-w-[280px]">
                              {res.tgt_uri ?? res.object ?? '—'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3 justify-end">
                            <span className="text-[12px] font-black text-primary">
                              {((res.confidence ?? res.score ?? 0) * 100).toFixed(0)}%
                            </span>
                            <Progress
                              value={(res.confidence ?? res.score ?? 0) * 100}
                              size="sm"
                              color="primary"
                              className="w-16"
                              radius="full"
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </ScrollShadow>
      </main>
    </div>
  );
}
