from alignx.core.engine import AlignEngine
from alignx.mappers.lexical import LevenshteinMapper
from alignx.mappers.semantic import SemanticMapper

# 1. Inicializamos el motor con las rutas a los archivos .owl
# Nota: OWLReady2 necesita las rutas para cargar los modelos en su propio entorno
engine = AlignEngine(source_ont="examples/ontologies/cob.owl", target_ont="examples/ontologies/uberon.owl")

# 2. Configuramos los mappers
engine.add_mapper(LevenshteinMapper)
engine.add_mapper(SemanticMapper)

# 3. Ejecutamos el alineamiento (Cascada para mayor velocidad)
print("Ejecutando alineamiento en cascada...")
matrix = engine.run_cascaded()
matches = engine.get_results(matrix, threshold=0.9)

print(f"\nSe han encontrado {len(matches)} matches iniciales.")

# 4. CAPA LÓGICA (V5): Validación de consistencia
# Esta capa funde ambas ontologías e inyecta los mapeos para detectar contradicciones.
# ¡Nota!: HermiT puede tardar unos segundos dependiendo del tamaño de las ontologías.
print("\nIniciando validación lógica con HermiT (Owlready2)...")
validation = engine.validate_logic(matches)

if validation:
    if validation.get("success"):
        print("✅ ¡Alineamiento lógicamente consistente! No se detectaron contradicciones.")
    else:
        inconsistent = validation.get("inconsistent_uris", [])
        print(f"⚠️ Se han detectado {len(inconsistent)} inconsistencias lógicas.")
        for uri in inconsistent[:5]: # Mostramos las primeras 5
            print(f"   - Clase insatisfactible: {uri}")
        if len(inconsistent) > 5:
            print(f"   ... y {len(inconsistent) - 5} más.")
else:
    print("❌ No se pudo realizar la validación lógica (comprueba las rutas y dependencias).")
