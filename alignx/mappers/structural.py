import numpy as np
import networkx as nx
from rdflib import RDFS
from .base import BaseMapper


class StructuralMapper(BaseMapper):
    mapper_type = "structural"

    def align(self, source_indices=None) -> np.ndarray:
        # Build directed hierarchy graphs
        g_src = nx.DiGraph([(str(o), str(s)) for s, p, o in self.source.triples((None, RDFS.subClassOf, None))])
        g_tgt = nx.DiGraph([(str(o), str(s)) for s, p, o in self.target.triples((None, RDFS.subClassOf, None))])

        n_src = len(self.source_uris)
        n_tgt = len(self.target_uris)

        if source_indices is None:
            source_indices = list(range(n_src))

        print(f"[Structural] Analizando topología (vectorizado) para {len(source_indices)}/{n_src} entidades...")

        # Pre-compute target metrics as NumPy arrays for vectorized operations
        tgt_strs = [str(v) for v in self.target_uris]
        tgt_children = np.array([len(list(g_tgt.successors(v))) if v in g_tgt else 0 for v in tgt_strs], dtype=float)
        tgt_parents = np.array([len(list(g_tgt.predecessors(v))) if v in g_tgt else 0 for v in tgt_strs], dtype=float)

        full_matrix = np.zeros((n_src, n_tgt))

        for i in source_indices:
            u_str = str(self.source_uris[i])
            u_children = float(len(list(g_src.successors(u_str)))) if u_str in g_src else 0.0
            u_parents = float(len(list(g_src.predecessors(u_str)))) if u_str in g_src else 0.0

            # Vectorized similarity across all targets at once
            child_sim = 1.0 - np.abs(u_children - tgt_children) / (np.maximum(u_children, tgt_children) + 1)
            parent_sim = 1.0 - np.abs(u_parents - tgt_parents) / (np.maximum(u_parents, tgt_parents) + 1)

            full_matrix[i] = (child_sim + parent_sim) / 2.0

        return full_matrix