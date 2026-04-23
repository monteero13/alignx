from abc import ABC, abstractmethod
import numpy as np

class BaseMapper(ABC):
    """Interfaz abstracta para asegurar que cualquier mapper sea compatible con AlignX."""
    
    mapper_type = "base"
    
    def __init__(self, source_ont, target_ont):
        self.source = source_ont
        self.target = target_ont

    @abstractmethod
    def align(self, source_indices=None) -> np.ndarray:
        """Calcula la similitud. Si se pasa source_indices, procesa solo esas filas."""
        pass