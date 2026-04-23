import numpy as np
import os
from concurrent.futures import ThreadPoolExecutor, as_completed
from rdflib import Graph, OWL, RDFS, SKOS, URIRef
from typing import List, Dict
from alignx.strategies.meta_analyzer import MetaAnalyzer
from alignx.utils.postprocessing import stable_marriage_filter
from alignx.utils.reporting import HTMLReportGenerator
from alignx.utils.serialization import AlignmentWriter
from alignx.utils.reasoning import LogicalValidator


class AlignEngine:
    def __init__(self, source_ont, target_ont, status_callback=None, model=None,
                 src_format: str = "xml", tgt_format: str = "xml"):
        self.status_callback = status_callback
        self._model = model  # Injected pre-loaded model (optional)
        self._report_status("loading", "Iniciando motor de alineamiento...")

        self._report_status("loading", "Cargando ontologías para análisis...")
        self.source_path = source_ont if isinstance(source_ont, str) else None
        self.target_path = target_ont if isinstance(target_ont, str) else None

        self.source_graph = Graph().parse(source_ont, format=src_format) if isinstance(source_ont, str) else source_ont
        self.target_graph = Graph().parse(target_ont, format=tgt_format) if isinstance(target_ont, str) else target_ont

        self._report_status("loading", "Extrayendo jerarquía de clases...")
        self.source_uris = sorted([s for s in self.source_graph.subjects(None, OWL.Class) if isinstance(s, URIRef)])
        self.target_uris = sorted([s for s in self.target_graph.subjects(None, OWL.Class) if isinstance(s, URIRef)])

        if not self.source_uris or not self.target_uris:
            raise ValueError("Una de las ontologías no contiene clases OWL definidas.")

        self.mappers = []
        self._suggestions = None

    def _report_status(self, stage, message):
        if self.status_callback:
            self.status_callback(stage, message)
        else:
            print(f"[Engine][{stage}] {message}")

    def _get_suggestions(self):
        """Caché para el MetaAnalyzer."""
        if self._suggestions is None:
            self._suggestions = MetaAnalyzer.suggest_weights(self.source_graph, self.target_graph)
            print(f"[Engine] MetaAnalyzer sugiere pesos: {self._suggestions}")
        return self._suggestions

    def add_mapper(self, mapper_class, weight=1.0, meta_analyzer=False):
        if meta_analyzer:
            suggestions = self._get_suggestions()
            weight = suggestions.get(mapper_class.mapper_type, weight)

        # Inject pre-loaded model into semantic mapper to avoid re-loading from disk
        if mapper_class.mapper_type == "semantic" and self._model is not None:
            instance = mapper_class(self.source_graph, self.target_graph, model=self._model)
        else:
            instance = mapper_class(self.source_graph, self.target_graph)

        instance.source_uris = self.source_uris
        instance.target_uris = self.target_uris
        self.mappers.append((instance, weight))

    def run(self) -> np.ndarray:
        """Ensemble paralelo: ejecuta todos los mappers en hilos concurrentes."""
        self._report_status("aligning", "Iniciando alineamiento Ensemble (paralelo)...")
        total_w = sum(w for _, w in self.mappers)
        n_src, n_tgt = len(self.source_uris), len(self.target_uris)
        final_matrix = np.zeros((n_src, n_tgt))

        def run_mapper(mapper, weight):
            self._report_status("aligning", f"Ejecutando mapeador: {mapper.__class__.__name__}...")
            return mapper.align(), weight

        with ThreadPoolExecutor(max_workers=len(self.mappers)) as executor:
            futures = {executor.submit(run_mapper, m, w): (m, w) for m, w in self.mappers}
            for future in as_completed(futures):
                sim_matrix, weight = future.result()
                if sim_matrix.shape != final_matrix.shape:
                    raise ValueError(f"Error de dimensiones en mapeador paralelo.")
                final_matrix += sim_matrix * (weight / total_w)

        return final_matrix

    def run_cascaded(self, threshold_lex_safe=0.95, validate_logic=False) -> np.ndarray:
        """
        Alineamiento en Cascada (V3):
        1. Léxico: Resuelve lo obvio con RapidFuzz vectorizado.
        2. Semántico: Resuelve la ambigüedad para el resto.
        3. Estructural: Valida/Refina el resultado semántico.
        """
        self._report_status("lexical", "Etapa 1: Iniciando evaluación Léxica (vectorizada)...")
        lexical_mapper = next((m for m, w in self.mappers if m.mapper_type == "lexical"), None)
        semantic_mapper = next((m for m, w in self.mappers if m.mapper_type == "semantic"), None)
        structural_mapper = next((m for m, w in self.mappers if m.mapper_type == "structural"), None)

        if not lexical_mapper or not semantic_mapper:
            raise ValueError("Se necesitan mappers léxicos y semánticos para el flujo en cascada.")

        n_src, n_tgt = len(self.source_uris), len(self.target_uris)
        final_matrix = np.zeros((n_src, n_tgt))

        # ETAPA 1: LÉXICA (vectorizada)
        lex_matrix = lexical_mapper.align()
        safe_mask = np.max(lex_matrix, axis=1) >= threshold_lex_safe
        safe_indices = np.where(safe_mask)[0]
        uncertain_indices = np.where(~safe_mask)[0]
        final_matrix[safe_indices] = lex_matrix[safe_indices]
        self._report_status("lexical", f"Léxica completada: {len(safe_indices)} entidades resueltas.")

        if len(uncertain_indices) > 0:
            # ETAPA 2: SEMÁNTICA (batched)
            self._report_status("semantic", f"Etapa 2: Evaluación Semántica (BERT) para {len(uncertain_indices)} entidades...")
            sem_matrix = semantic_mapper.align(source_indices=uncertain_indices)
            final_matrix[uncertain_indices] = sem_matrix[uncertain_indices]
            self._report_status("semantic", "Semántica completada.")

            # ETAPA 3: ESTRUCTURAL
            if structural_mapper:
                self._report_status("structural", "Etapa 3: Refinamiento Estructural (Grafo de sub-clases)...")
                str_matrix = structural_mapper.align(source_indices=uncertain_indices)
                final_matrix[uncertain_indices] = (final_matrix[uncertain_indices] + str_matrix[uncertain_indices]) / 2.0
                self._report_status("structural", "Refinamiento estructural completado.")

        return final_matrix

    def validate_logic(self, results, reasoner: str = "hermit"):
        self._report_status("logic", f"Etapa Final: Validación lógica con {reasoner.upper()}...")
        if not self.source_path or not self.target_path:
            self._report_status("logic", "Error: No se puede validar lógica (Faltan rutas de archivos).")
            return None
        res = LogicalValidator.validate(results, self.source_path, self.target_path, reasoner=reasoner)
        if res.get("success"):
            self._report_status("logic", "Validación lógica completada con éxito.")
        else:
            self._report_status("logic", f"Validación lógica fallida: {res.get('error')}")
        return res

    def _get_label(self, graph, uri):
        node = uri if isinstance(uri, URIRef) else URIRef(str(uri))
        for label in graph.objects(node, RDFS.label):
            return str(label)
        for label in graph.objects(node, SKOS.prefLabel):
            return str(label)
        return str(uri).split('#')[-1].split('/')[-1]

    def get_results(self, matrix, threshold=0.7, use_stable_marriage=True) -> List[Dict]:
        results = []
        if use_stable_marriage:
            partners = stable_marriage_filter(matrix)
            iterator = enumerate(partners)
        else:
            iterator = enumerate(np.argmax(matrix, axis=1))

        for i, j in iterator:
            if j != -1 and matrix[i, j] >= threshold:
                uri_s = self.source_uris[i]
                uri_t = self.target_uris[j]
                results.append({
                    "src_label": self._get_label(self.source_graph, uri_s),
                    "src_uri": str(uri_s),
                    "tgt_label": self._get_label(self.target_graph, uri_t),
                    "tgt_uri": str(uri_t),
                    "score": float(matrix[i, j])
                })
        return sorted(results, key=lambda x: x['score'], reverse=True)

    def save_alignment(self, results, output_path, format="rdf"):
        uri_s = str(self.source_graph.identifier) if hasattr(self.source_graph, 'identifier') else "source"
        uri_t = str(self.target_graph.identifier) if hasattr(self.target_graph, 'identifier') else "target"
        return AlignmentWriter.write(results, uri_s, uri_t, output_path, format=format)

    def generate_report(self, results, output_path="reports/alignment_report.html"):
        src_name = os.path.basename(str(self.source_graph.identifier)) if hasattr(self.source_graph, 'identifier') else "Source"
        tgt_name = os.path.basename(str(self.target_graph.identifier)) if hasattr(self.target_graph, 'identifier') else "Target"

        if src_name and (len(src_name) > 30 or src_name in [".", "rdflib"]): src_name = "Source Ontology"
        if tgt_name and (len(tgt_name) > 30 or tgt_name in [".", "rdflib"]): tgt_name = "Target Ontology"

        weights = self._get_suggestions()
        path = HTMLReportGenerator.generate(src_name, tgt_name, weights, results, output_path)
        print(f"[Engine] Reporte HTML generado en: {path}")
        return path