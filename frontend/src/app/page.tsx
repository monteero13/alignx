"use client";

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { translations, Language } from '@/lib/i18n';

import AppHeader from "@/components/AppHeader";
import AlignmentToolbar from "@/components/AlignmentToolbar";
import WorkspaceArea from "@/components/WorkspaceArea";
import AppFooter from "@/components/AppFooter";
import SettingsOverlay, { ReasonerType } from "@/components/SettingsOverlay";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export default function AlignXWorkbench() {
  const [lang, setLang] = useState<Language>('es');
  const t = translations[lang];
  const router = useRouter();

  // Engine State
  const [sourceFile, setSourceFile] = useState<any>(null);
  const [targetFile, setTargetFile] = useState<any>(null);
  const [methodology, setMethodology] = useState<'cascaded' | 'ensemble'>('cascaded');
  const [threshold, setThreshold] = useState(0.7);
  const [validateLogic, setValidateLogic] = useState(true);
  const [useMeta, setUseMeta] = useState(false);
  const [reasoner, setReasoner] = useState<ReasonerType>('hermit');

  const [isAligning, setIsAligning] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<any>(null);

  // UI State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const pollingRef = useRef<any>(null);

  useEffect(() => {
    if (isAligning && jobId) {
      pollingRef.current = setInterval(async () => {
        try {
          const resp = await axios.get(`${API_URL}/status/${jobId}`);
          setJobStatus(resp.data);

          if (resp.data.status === 'completed') {
            clearInterval(pollingRef.current);
            setIsAligning(false);
            const matches = resp.data.results || [];
            // Persist to sessionStorage so /resultados and /logs can read it
            try {
              sessionStorage.setItem('alignx_results', JSON.stringify(matches));
              sessionStorage.setItem('alignx_job_status', JSON.stringify(resp.data));
              sessionStorage.setItem('alignx_job_id', jobId!);
            } catch {}
            // Navigate to the results page
            router.push('/resultados');
          } else if (resp.data.status === 'failed') {
            clearInterval(pollingRef.current);
            setIsAligning(false);
          }
        } catch (error) {
          console.error("Polling error:", error);
        }
      }, 1500);
    }
    return () => clearInterval(pollingRef.current);
  }, [isAligning, jobId]);

  const onFileUpload = async (e: any, type: 'source' | 'target') => {
    const file = e.file || e.target?.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const resp = await axios.post(`${API_URL}/upload`, formData);
      if (type === 'source') setSourceFile(resp.data);
      else setTargetFile(resp.data);
    } catch {
      alert("Error al subir archivo");
    }
  };

  const runAlignment = async () => {
    if (!sourceFile || !targetFile) return;

    setIsAligning(true);
    setJobStatus({ status: 'pending', stage: 'initializing', message: t.status.initializing });

    try {
      const resp = await axios.post(`${API_URL}/align`, {
        source_path: sourceFile.file_path,
        target_path: targetFile.file_path,
        methodology,
        threshold,
        validate_logic: validateLogic,
        use_meta_analyzer: useMeta,
        reasoner,
      });
      setJobId(resp.data.job_id);
    } catch {
      setIsAligning(false);
      setJobStatus({ status: 'failed', message: t.status.failed });
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden antialiased text-slate-900">
      <AppHeader
        lang={lang}
        setLang={setLang}
        t={t}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <AlignmentToolbar
        methodology={methodology}
        setMethodology={setMethodology}
        validateLogic={validateLogic}
        setValidateLogic={setValidateLogic}
        threshold={threshold}
        setThreshold={setThreshold}
        runAlignment={runAlignment}
        isAligning={isAligning}
        canRun={!!sourceFile && !!targetFile}
        t={t}
      />

      <div className="flex flex-1 overflow-hidden relative">
        <main className="flex-1 overflow-y-auto bg-slate-50/20">
          <WorkspaceArea
            activeTab="workspace"
            sourceFile={sourceFile}
            targetFile={targetFile}
            onFileUpload={onFileUpload}
            runAlignment={runAlignment}
            isAligning={isAligning}
            results={[]}
            jobStatus={jobStatus}
            t={t}
          />
        </main>
      </div>

      <AppFooter
        t={t}
        sourceFile={sourceFile}
        targetFile={targetFile}
        isAligning={isAligning}
        methodology={methodology}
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
