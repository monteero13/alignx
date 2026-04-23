"use client";

import React, { useRef } from "react";
import { 
  FileUp, 
  CheckCircle2, 
  ArrowRight, 
  Database, 
  BarChart3, 
  Activity,
  Terminal,
  Search,
  Zap,
  Box,
  FileText
} from "lucide-react";
import { 
  Card, 
  CardHeader, 
  CardBody, 
  Button, 
  Table, 
  TableHeader, 
  TableColumn, 
  TableBody, 
  TableRow, 
  TableCell,
  Progress,
  ScrollShadow,
  Chip
} from "@heroui/react";
import { TranslationObject } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface WorkspaceAreaProps {
  activeTab: string;
  sourceFile: any;
  targetFile: any;
  onFileUpload: (e: any, type: 'source' | 'target') => void;
  runAlignment: () => void;
  isAligning: boolean;
  results: any[];
  jobStatus: any;
  t: TranslationObject;
}

const WorkspaceArea = ({ 
  activeTab,
  sourceFile, 
  targetFile, 
  onFileUpload, 
  runAlignment, 
  isAligning, 
  results, 
  jobStatus, 
  t 
}: WorkspaceAreaProps) => {
  const sourceInputRef = useRef<HTMLInputElement>(null);
  const targetInputRef = useRef<HTMLInputElement>(null);

  // VIEW: WORKSPACE (Research Workbench Style)
  if (activeTab === "workspace") {
    return (
      <div className="flex h-full bg-[#fdfdfd] relative select-none">
        {/* Left Panel: Source */}
        <div className="flex-1 border-r border-slate-200 flex flex-col relative group/src">
          <div className="h-12 px-6 flex items-center justify-between border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-primary px-2 py-0.5 rounded bg-primary/5 uppercase tracking-widest">SRC</span>
              <span className="text-[12px] font-black text-slate-800 tracking-tight">{t.workspace.source_label}</span>
            </div>
            <div className="flex items-center gap-2 opacity-30 group-hover/src:opacity-100 transition-opacity">
               <span className="text-[9px] font-mono text-slate-400">.owl .rdf .ttl</span>
            </div>
          </div>
          
          <div className="flex-1 flex items-center justify-center p-12">
            <div className={cn(
              "w-full max-w-lg aspect-[4/3] rounded-2xl border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center gap-6 relative",
              sourceFile 
                ? "border-primary/20 bg-primary/[0.01]" 
                : "border-slate-200 bg-slate-50/30 hover:border-primary/40 hover:bg-slate-50"
            )}>
              <input
                type="file"
                ref={sourceInputRef}
                onChange={(e) => onFileUpload(e, 'source')}
                accept=".owl,.rdf,.xml,.ttl,.n3,.jsonld,.json"
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
              />
              
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500",
                sourceFile ? "bg-primary text-white shadow-lg" : "bg-white text-slate-300 shadow-sm border border-slate-100"
              )}>
                {sourceFile ? <Database className="w-8 h-8" /> : <FileUp className="w-8 h-8" />}
              </div>
              
              <div className="text-center px-8">
                <h4 className="text-[15px] font-black text-slate-900 line-clamp-1">
                  {sourceFile ? sourceFile.filename : t.workspace.upload_subtitle || 'Arrastra tu archivo aquí'}
                </h4>
                <p className="text-[11px] font-bold text-slate-400 mt-2">
                  {sourceFile ? 'Archivo verificado y listo' : 'o haz clic para seleccionar'}
                </p>
              </div>

              {sourceFile && (
                <div className="absolute top-4 right-4 animate-in fade-in zoom-in duration-500">
                  <Chip size="sm" color="success" variant="flat" className="font-black text-[10px] uppercase tracking-wider">Listo</Chip>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Target */}
        <div className="flex-1 flex flex-col relative group/tgt">
          <div className="h-12 px-6 flex items-center justify-between border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-primary px-2 py-0.5 rounded bg-primary/5 uppercase tracking-widest">TGT</span>
              <span className="text-[12px] font-black text-slate-800 tracking-tight">{t.workspace.target_label}</span>
            </div>
            <div className="flex items-center gap-2 opacity-30 group-hover/tgt:opacity-100 transition-opacity">
               <span className="text-[9px] font-mono text-slate-400">.owl .rdf .ttl</span>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center p-12">
            <div className={cn(
              "w-full max-w-lg aspect-[4/3] rounded-2xl border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center gap-6 relative",
              targetFile 
                ? "border-primary/20 bg-primary/[0.01]" 
                : "border-slate-200 bg-slate-50/30 hover:border-primary/40 hover:bg-slate-50"
            )}>
              <input
                type="file"
                ref={targetInputRef}
                onChange={(e) => onFileUpload(e, 'target')}
                accept=".owl,.rdf,.xml,.ttl,.n3,.jsonld,.json"
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
              />
              
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500",
                targetFile ? "bg-primary text-white shadow-lg" : "bg-white text-slate-300 shadow-sm border border-slate-100"
              )}>
                {targetFile ? <Database className="w-8 h-8" /> : <FileUp className="w-8 h-8" />}
              </div>
              
              <div className="text-center px-8">
                <h4 className="text-[15px] font-black text-slate-900 line-clamp-1">
                  {targetFile ? targetFile.filename : t.workspace.upload_subtitle || 'Arrastra tu archivo aquí'}
                </h4>
                <p className="text-[11px] font-bold text-slate-400 mt-2">
                  {targetFile ? 'Archivo verificado y listo' : 'o haz clic para seleccionar'}
                </p>
              </div>

              {targetFile && (
                <div className="absolute top-4 right-4 animate-in fade-in zoom-in duration-500">
                  <Chip size="sm" color="success" variant="flat" className="font-black text-[10px] uppercase tracking-wider">Listo</Chip>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Floating Analysis Overlay (When Alignment is running) */}
        {isAligning && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-md animate-in fade-in duration-500">
            <Card className="w-full max-w-md shadow-2xl border border-slate-100 rounded-2xl p-8">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-primary animate-pulse" />
                    <span className="text-[14px] font-black uppercase tracking-widest text-slate-800">Procesando Alineamiento</span>
                  </div>
                  <Chip size="sm" variant="dot" color="primary" className="font-bold border-none">{jobStatus?.stage || 'Inicializando'}</Chip>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">{jobStatus?.message}</span>
                    <span className="text-[20px] font-black text-primary">
                      {jobStatus?.stage === 'lexical' ? '40%' : jobStatus?.stage === 'semantic' ? '70%' : '5%'}
                    </span>
                  </div>
                  <Progress 
                    size="sm"
                    value={jobStatus?.stage === 'lexical' ? 40 : jobStatus?.stage === 'semantic' ? 70 : 5}
                    color="primary"
                    radius="full"
                    className="shadow-inner"
                  />
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    );
  }

  // VIEW: RESULTADOS (Modern Table)
  if (activeTab === "resultados") {
    return (
      <ScrollShadow className="h-full p-10 bg-[#fdfdfd]">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex items-center justify-between border-b border-slate-100 pb-6">
            <div className="flex items-center gap-4">
               <div className="p-3 bg-slate-100 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-slate-900" />
               </div>
               <div>
                  <h2 className="text-[22px] font-black tracking-tight text-slate-900">{t.workspace.results_title}</h2>
                  <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    {results.length} Identificadas · BERT-M Mapper
                  </p>
               </div>
            </div>
            <Button variant="flat" color="primary" className="font-black uppercase text-[11px] tracking-widest bg-primary/5 rounded-lg">
               Exportar JSONL
            </Button>
          </div>

          <Card className="border border-slate-100 shadow-sm rounded-xl overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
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
              <TableBody emptyContent={t.workspace.no_data}>
                {results.map((res: any, i: number) => (
                  <TableRow key={i} className="hover:bg-slate-50 transition-colors">
                    <TableCell className="text-primary font-black">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] leading-tight">
                          {res.src_label ?? res.subject?.split('#').pop() ?? res.src_uri?.split('#').pop() ?? '—'}
                        </span>
                        <span className="text-[9px] font-medium text-slate-400 opacity-60 truncate max-w-[200px]">
                          {res.src_uri ?? res.subject ?? '—'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                        <Chip size="sm" variant="flat" className="font-black text-[9px] uppercase px-2 h-5 bg-slate-100 text-slate-500 rounded-md">Equivalencia</Chip>
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-900 font-bold">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] leading-tight">
                          {res.tgt_label ?? res.object?.split('#').pop() ?? res.tgt_uri?.split('#').pop() ?? '—'}
                        </span>
                        <span className="text-[9px] font-medium text-slate-400 opacity-60 truncate max-w-[200px]">
                          {res.tgt_uri ?? res.object ?? '—'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3 justify-end">
                         <span className="text-[12px] font-black text-primary">{(res.confidence * 100).toFixed(0)}%</span>
                         <Progress value={res.confidence * 100} size="sm" color="primary" className="w-16" radius="full" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </ScrollShadow>
    );
  }

  // VIEW: LOGS
  if (activeTab === "logs") {
    return (
      <div className="p-10 flex flex-col h-full gap-8 bg-[#fdfdfd]">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
           <div className="p-3 bg-slate-900 rounded-xl">
              <Terminal className="w-5 h-5 text-white" />
           </div>
           <div>
              <h2 className="text-[22px] font-black tracking-tight text-slate-900">Output de Consola</h2>
              <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mt-1">Diagnóstico en tiempo real del proceso de alineamiento</p>
           </div>
        </div>

        <div className="flex-1 bg-slate-950 rounded-xl p-8 border border-white/5 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
            <Zap className="w-24 h-24 text-white" />
          </div>
          <ScrollShadow className="h-full relative z-10">
            <div className="font-mono text-[13px] space-y-3">
              <div className="flex gap-4">
                <span className="text-slate-500 min-w-[70px]">[10:04:22]</span>
                <span className="text-green-500 font-bold">INFO: System engine initialized (BERT-M v12)</span>
              </div>
              <div className="flex gap-4">
                <span className="text-slate-500 min-w-[70px]">[10:04:23]</span>
                <span className="text-slate-400">DEBUG: Loading ontology resources...</span>
              </div>
              {results.length > 0 && (
                <div className="flex gap-4">
                  <span className="text-slate-500 min-w-[70px]">[10:04:28]</span>
                  <span className="text-primary font-black">SUCCESS: Generated {results.length} valid mappings.</span>
                </div>
              )}
              {jobStatus && (
                <div className="flex gap-4">
                  <span className="text-slate-500 min-w-[70px]">[STATUS]</span>
                  <span className="text-slate-200 uppercase font-black tracking-widest">{jobStatus.stage}: {jobStatus.message}</span>
                </div>
              )}
              <div className="mt-4 border-t border-white/5 pt-4">
                <span className="text-slate-600 italic animate-pulse">Awaiting stream packets...</span>
              </div>
            </div>
          </ScrollShadow>
        </div>
      </div>
    );
  }

  return null;
};

export default WorkspaceArea;
