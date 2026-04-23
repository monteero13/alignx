from alignx.core.engine import AlignEngine
from alignx.mappers.lexical import LevenshteinMapper
from alignx.mappers.semantic import SemanticMapper
from alignx.mappers.structural import StructuralMapper

# 1. Inicializamos el motor
engine = AlignEngine(source_ont="examples/ontologies/cob.owl", target_ont="examples/ontologies/uberon.owl")

# 2. Registramos los mappers
# El orden no importa en el registro, run_cascaded buscará mappers de tipo 
# 'lexical', 'semantic' y 'structural'.
engine.add_mapper(LevenshteinMapper)
engine.add_mapper(SemanticMapper)
engine.add_mapper(StructuralMapper)

# 3. EJECUCIÓN EN CASCADA (V3)
# threshold_lex_safe: Si Levenshtein da >0.95, se acepta el match y no pasa a semántica.
# Esto optimiza el rendimiento drásticamente.
print("Iniciando alineamiento en cascada...")
matrix = engine.run_cascaded(threshold_lex_safe=0.95)

# 4. Procesamiento de resultados finales
matches = engine.get_results(matrix, threshold=0.85, use_stable_marriage=True)

print(f"\nAlineamiento Cascaded completado: {len(matches)} coincidencias encontradas.")

for match in matches:
    print(f"Match: {match['src_label']} -> {match['tgt_label']} (Score: {match['score']:.2f})")

# 5. Generar informe visual e informes de datos (RDF/JSON)
engine.generate_report(matches, output_path="reports/cascaded_report.html")

print("\nGuardando alineación en formatos estándar...")
engine.save_alignment(matches, "reports/alignment.rdf", format="rdf")
engine.save_alignment(matches, "reports/alignment.json", format="json")
print("Archivos generados en la carpeta 'reports/'.")
