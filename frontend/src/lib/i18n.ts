export const translations = {
  en: {
    nav: {
      workspace: "Workspace",
      resultados: "Outcomes",
      logs: "Logs",
      docs: "Docs",
      api: "API",
      settings: "Settings"
    },
    header: {
      version: "v2.4",
      ready_status: "System Ready"
    },
    config: {
      pipeline: "PIPELINE",
      methodology: "Methodology",
      cascaded: "Cascaded",
      ensemble: "Ensemble",
      cascaded_desc: "Fast",
      ensemble_desc: "Precise",
      validation: "LOGICAL VALIDATION",
      reasoner: "HermiT Reasoner",
      reasoner_desc: "OWL DL consistency",
      threshold: "SIMILARITY THRESHOLD",
      min_confidence: "Min. confidence",
      permissive: "Permissive",
      strict: "Strict",
      active_model: "ACTIVE MODEL",
      core: "Core: BERT-M v12",
      embeddings: "Embeddings: 768-dim",
      latency: "Latency: ~120ms"
    },
    workspace: {
      source_label: "Source Ontology",
      target_label: "Target Ontology",
      tag_src: "SRC",
      tag_tgt: "TGT",
      upload_title: "Drag your ontology here",
      upload_subtitle: "or click to select from system",
      ready: "Ready",
      analysis_panel: "Analysis Panel",
      no_data: "No data",
      analysis_desc: "Load both ontologies and execute alignment. Metrics will appear here.",
      execute: "Execute Alignment",
      results_title: "Results",
      reset: "Reset Session",
      reasoner_info: "Reasoner: HermiT / Pellet",
      table_subject: "Subject",
      table_object: "Object",
      table_confidence: "Confidence",
      files_loaded: "files loaded"
    },
    settings: {
      title: "Engine Settings",
      description: "Configure advanced alignment parameters for research performance.",
      reasoner: "Primary Reasoner",
      meta: "Meta-Analyzer Weights",
      meta_desc: "Use structural analysis to weight semantic results.",
      close: "Close"
    },
    footer: {
      copyright: "AlignX Research Tools © 2026 · Khaos Research Ecosystem",
      version_tag: "v2.4.0-beta"
    },
    status: {
      initializing: "Initializing engine...",
      failed: "Alignment Failed"
    }
  },
  es: {
    nav: {
      workspace: "Workspace",
      resultados: "Resultados",
      logs: "Logs",
      docs: "Docs",
      api: "API",
      settings: "Ajustes"
    },
    header: {
      version: "v2.4",
      ready_status: "Sistema listo"
    },
    config: {
      pipeline: "PIPELINE",
      methodology: "Metodología",
      cascaded: "Cascada",
      ensemble: "Ensamble",
      cascaded_desc: "Rápido",
      ensemble_desc: "Preciso",
      validation: "VALIDACIÓN LÓGICA",
      reasoner: "HermiT Reasoner",
      reasoner_desc: "OWL DL consistency",
      threshold: "UMBRAL DE SIMILITUD",
      min_confidence: "Min. confidence",
      permissive: "Permisivo",
      strict: "Estricto",
      active_model: "MODELO ACTIVO",
      core: "Core: BERT-M v12",
      embeddings: "Embeddings: 768-dim",
      latency: "Latencia: ~120ms"
    },
    workspace: {
      source_label: "Ontología Origen",
      target_label: "Ontología Destino",
      tag_src: "SRC",
      tag_tgt: "TGT",
      upload_title: "Arrastra tu ontología",
      upload_subtitle: "o haz clic para explorar",
      ready: "Listo",
      analysis_panel: "Panel de Análisis",
      no_data: "Sin datos",
      analysis_desc: "Carga ambas ontologías y ejecuta el alineamiento. Las métricas aparecerán aquí.",
      execute: "Ejecutar Alineamiento",
      results_title: "Resultados",
      reset: "Reiniciar Sesión",
      reasoner_info: "Razonador: HermiT / Pellet",
      table_subject: "Sujeto",
      table_object: "Objeto",
      table_confidence: "Confianza",
      files_loaded: "archivos cargados"
    },
    settings: {
      title: "Ajustes del Motor",
      description: "Configura parámetros avanzados de alineamiento para rendimiento de investigación.",
      reasoner: "Razonador Primario",
      meta: "Pesos Meta-Analyzer",
      meta_desc: "Usa análisis estructural para ponderar resultados semánticos.",
      close: "Cerrar"
    },
    footer: {
      copyright: "AlignX Research Tools © 2026 · Ecosistema Khaos Research",
      version_tag: "v2.4.0-beta"
    },
    status: {
      initializing: "Iniciando motor...",
      failed: "Error en Alineamiento"
    }
  }
};

export type Language = 'en' | 'es';
export type TranslationObject = typeof translations.en;
