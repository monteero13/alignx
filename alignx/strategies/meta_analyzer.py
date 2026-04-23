import numpy as np
from rdflib import RDFS

class MetaAnalyzer:
    """Analiza la naturaleza de las ontologías para sugerir pesos."""
    
    @staticmethod
    def suggest_weights(graph_src, graph_tgt):
        # 1. Ver cuántas etiquetas reales tienen
        def label_density(g):
            classes = list(g.subjects(None, None)) # Simplificado
            labels = list(g.subjects(RDFS.label, None))
            return len(labels) / len(classes) if classes else 0

        d1 = label_density(graph_src)
        d2 = label_density(graph_tgt)
        avg_density = (d1 + d2) / 2

        # 2. Lógica de decisión
        if avg_density < 0.2:
            # Si casi no hay etiquetas, confiamos en la estructura
            return {"lexical": 0.1, "semantic": 0.1, "structural": 0.8}
        elif avg_density > 0.8:
            # Si están bien documentadas, el significado es clave
            return {"lexical": 0.2, "semantic": 0.6, "structural": 0.2}
        else:
            # Balance estándar
            return {"lexical": 0.3, "semantic": 0.4, "structural": 0.3}