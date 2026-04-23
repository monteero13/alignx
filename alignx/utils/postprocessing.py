import numpy as np

def stable_marriage_filter(matrix: np.ndarray):
    """
    Aplica el algoritmo de Gale-Shapley para obtener un matching 1:1 estable.
    La matriz debe ser de Similitud (donde valores altos son mejores).
    """
    n_src, n_tgt = matrix.shape
    # -1 indica que no tienen pareja aún
    src_partners = [-1] * n_src
    tgt_partners = [-1] * n_tgt
    
    # Lista de nodos origen que aún no tienen pareja
    free_srcs = list(range(n_src))
    
    # Ordenar las preferencias de cada nodo origen (de mayor a menor similitud)
    # Solo consideramos aquellos con score > 0
    src_preferences = [
        sorted([j for j in range(n_tgt) if matrix[i,j] > 0], 
               key=lambda j: matrix[i,j], reverse=True)
        for i in range(n_src)
    ]
    
    # Puntero para saber cuál es la siguiente opción de cada src
    next_choice = [0] * n_src

    while free_srcs:
        u = free_srcs.pop(0)
        
        # Si u ya no tiene más opciones que le interesen, se queda solo
        if next_choice[u] >= len(src_preferences[u]):
            continue
            
        v = src_preferences[u][next_choice[u]]
        next_choice[u] += 1
        
        current_partner_v = tgt_partners[v]
        
        if current_partner_v == -1:
            # v está libre, se aceptan
            tgt_partners[v] = u
            src_partners[u] = v
        else:
            # v ya tiene pareja, ¿prefiere a u o a la que ya tiene?
            if matrix[u, v] > matrix[current_partner_v, v]:
                # Prefiere a u. El antiguo queda libre.
                tgt_partners[v] = u
                src_partners[u] = v
                free_srcs.append(current_partner_v)
            else:
                # Se queda con el que tiene, u sigue libre
                free_srcs.append(u)
                
    return src_partners # Retorna lista donde index=src, value=tgt