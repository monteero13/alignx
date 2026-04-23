import numpy as np
import torch
from rdflib import RDFS, SKOS
from .base import BaseMapper


class SemanticMapper(BaseMapper):
    mapper_type = "semantic"

    def __init__(self, source_graph, target_graph, model=None):
        super().__init__(source_graph, target_graph)
        # Detect GPU automatically — falls back to CPU if not available
        try:
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
            if self.device == "cuda":
                # Test the device by moving a tiny tensor
                torch.zeros(1).to("cuda")
        except Exception as e:
            print(f"[Semantic] Warning: CUDA detected but failed to initialize ({str(e)}). Falling back to CPU.")
            self.device = "cpu"

        if model is not None:
            self.model = model
            try:
                self.model.to(self.device)
            except Exception:
                print(f"[Semantic] Error moving model to {self.device}, staying on current device.")
        else:
            from sentence_transformers import SentenceTransformer
            self.model = SentenceTransformer(
                'paraphrase-multilingual-MiniLM-L12-v2',
                device=self.device
            )
        print(f"[Semantic] Usando dispositivo: {self.device.upper()}")

    def _get_label(self, graph, uri):
        for label in graph.objects(uri, RDFS.label):
            return str(label)
        for label in graph.objects(uri, SKOS.prefLabel):
            return str(label)
        return str(uri).split('#')[-1].split('/')[-1].replace('_', ' ')

    def align(self, source_indices=None) -> np.ndarray:
        n_src = len(self.source_uris)
        n_tgt = len(self.target_uris)

        if source_indices is None:
            source_indices = list(range(n_src))

        print(f"[Semantic] Procesando {len(source_indices)}/{n_src} clases de origen...")
        src_subset_uris = [self.source_uris[i] for i in source_indices]
        src_labels = [self._get_label(self.source, u) for u in src_subset_uris]
        tgt_labels = [self._get_label(self.target, v) for v in self.target_uris]

        print("[Semantic] Generando embeddings BERT...")
        embeddings_src = self.model.encode(
            src_labels, batch_size=64, convert_to_numpy=True,
            show_progress_bar=True, device=self.device
        ).astype('float32')
        embeddings_tgt = self.model.encode(
            tgt_labels, batch_size=64, convert_to_numpy=True,
            show_progress_bar=True, device=self.device
        ).astype('float32')

        # ---------------------------------------------------------------
        # FAISS APPROXIMATE NEAREST NEIGHBOUR (ANN)
        # Complexity: O(n · log(m)) instead of O(n · m · d)
        # ---------------------------------------------------------------
        full_matrix = np.zeros((n_src, n_tgt), dtype='float32')
        top_k = min(50, n_tgt)   # retrieve this many neighbours per source

        try:
            import faiss  # optional but strongly recommended

            # Normalize embeddings so inner-product == cosine similarity
            faiss.normalize_L2(embeddings_src)
            faiss.normalize_L2(embeddings_tgt)

            # IVF index — fast for medium/large target sets (≥256 vectors)
            # Falls back to flat (exact) index for small sets
            dimension = embeddings_tgt.shape[1]
            if n_tgt >= 256:
                n_lists = max(1, int(np.sqrt(n_tgt)))   # typical rule-of-thumb
                quantizer = faiss.IndexFlatIP(dimension)
                index = faiss.IndexIVFFlat(quantizer, dimension, n_lists, faiss.METRIC_INNER_PRODUCT)
                index.train(embeddings_tgt)
                index.add(embeddings_tgt)
                index.nprobe = max(1, n_lists // 4)      # search 25% of lists
            else:
                index = faiss.IndexFlatIP(dimension)
                index.add(embeddings_tgt)

            print(f"[Semantic] Búsqueda FAISS (top-{top_k} vecinos)...")
            scores_2d, indices_2d = index.search(embeddings_src, top_k)

            # Scatter ANN results into the full matrix — unvisited cells stay 0
            for row_idx, (src_i, nbr_indices, nbr_scores) in enumerate(
                zip(source_indices, indices_2d, scores_2d)
            ):
                valid = nbr_indices >= 0   # FAISS uses -1 as padding
                tgt_js = nbr_indices[valid]
                sim   = np.clip(nbr_scores[valid], 0, 1)
                full_matrix[src_i, tgt_js] = sim

            print("[Semantic] FAISS completado.")

        except ImportError:
            # Fallback: full cosine similarity (exact but O(n·m·d))
            print("[Semantic] FAISS no disponible, usando cosine similarity exacta...")
            from sentence_transformers import util
            import torch

            t_src = torch.from_numpy(embeddings_src)
            t_tgt = torch.from_numpy(embeddings_tgt)
            cosine_scores = util.cos_sim(t_src, t_tgt).numpy()
            scores_np = np.clip(cosine_scores, 0, 1)
            for idx, row_scores in zip(source_indices, scores_np):
                full_matrix[idx] = row_scores

        return full_matrix