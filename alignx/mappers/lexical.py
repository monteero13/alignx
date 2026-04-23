import numpy as np
from rapidfuzz import process, fuzz
from rdflib import RDFS, SKOS
from collections import defaultdict
from .base import BaseMapper


def _char_ngrams(text: str, n: int = 3) -> set:
    """Return the set of character n-grams for a string."""
    text = text.lower().strip()
    if len(text) < n:
        return {text}
    return {text[i:i+n] for i in range(len(text) - n + 1)}


class LevenshteinMapper(BaseMapper):
    mapper_type = "lexical"

    def _get_label(self, graph, uri):
        for label in graph.objects(uri, RDFS.label):
            return str(label).lower()
        for label in graph.objects(uri, SKOS.prefLabel):
            return str(label).lower()
        return str(uri).split('#')[-1].split('/')[-1].lower()

    def _build_ngram_index(self, labels: list[str], n: int = 3) -> dict:
        """
        Build an inverted index: ngram → list of label indices.
        Used to find candidates that share at least one n-gram with a query.
        """
        index = defaultdict(list)
        for i, label in enumerate(labels):
            for gram in _char_ngrams(label, n):
                index[gram].append(i)
        return index

    def align(self, source_indices=None) -> np.ndarray:
        n_src = len(self.source_uris)
        n_tgt = len(self.target_uris)

        if source_indices is None:
            source_indices = list(range(n_src))

        # Pre-compute all labels
        src_subset_uris = [self.source_uris[i] for i in source_indices]
        src_labels = [self._get_label(self.source, u) for u in src_subset_uris]
        tgt_labels = [self._get_label(self.target, v) for v in self.target_uris]

        # ---------------------------------------------------------------
        # N-GRAM BLOCKING
        # For each source label, find only target labels that share ≥1
        # 3-gram. This prunes up to ~90%+ of pairs before Levenshtein.
        # ---------------------------------------------------------------
        print(f"[Lexical] Construyendo índice n-gram ({n_src} src, {n_tgt} tgt)...")
        ngram_index = self._build_ngram_index(tgt_labels, n=3)

        full_matrix = np.zeros((n_src, n_tgt))

        for row_idx, (src_i, src_label) in enumerate(zip(source_indices, src_labels)):
            # Collect candidate target indices sharing ≥1 3-gram
            src_grams = _char_ngrams(src_label, n=3)
            candidate_set = set()
            for gram in src_grams:
                candidate_set.update(ngram_index.get(gram, []))

            if not candidate_set:
                # No shared n-grams → all scores stay 0
                continue

            candidates = sorted(candidate_set)
            candidate_labels = [tgt_labels[j] for j in candidates]

            # Run Levenshtein only against the candidate subset (C-speed)
            scores = process.cdist(
                [src_label], candidate_labels,
                scorer=fuzz.ratio,
                workers=1   # single row already small
            )[0] / 100.0

            for j, score in zip(candidates, scores):
                full_matrix[src_i, j] = float(np.clip(score, 0, 1))

        avg_candidates = (full_matrix > 0).sum(axis=1).mean()
        print(f"[Lexical] Completado. Media de candidatos por entidad: {avg_candidates:.1f}/{n_tgt}")

        return full_matrix