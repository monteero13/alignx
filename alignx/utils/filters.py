import numpy as np
from typing import List, Tuple

def apply_threshold(matrix: np.ndarray, threshold: float = 0.7) -> List[Tuple[int, int, float]]:
    """
    Convierte la matriz de similitud en una lista de pares (i, j) 
    que superan el umbral de confianza.
    """
    matches = []
    indices = np.argwhere(matrix >= threshold)
    
    for i, j in indices:
        matches.append((i, j, matrix[i, j]))
        
    # Ordenar por score descendente
    return sorted(matches, key=lambda x: x[2], reverse=True)