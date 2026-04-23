from alignx.core.engine import AlignEngine
from alignx.mappers.lexical import LevenshteinMapper
from alignx.mappers.semantic import SemanticMapper
from alignx.mappers.structural import StructuralMapper

# Usamos URIs de ejemplo o archivos locales .owl
engine = AlignEngine(source_ont="examples/ontologies/cob.owl", target_ont="examples/ontologies/uberon.owl")

# Configuramos el Ensemble:
# Usamos meta_analyzer=True para que el MetaAnalyzer decida el peso óptimo
engine.add_mapper(LevenshteinMapper, meta_analyzer=True)
engine.add_mapper(SemanticMapper, meta_analyzer=True)
engine.add_mapper(StructuralMapper, meta_analyzer=True)

# Ejecutamos el motor (el pesaje ya está configurado)
matrix = engine.run()
matches = engine.get_results(matrix, threshold=0.85, use_stable_marriage=True)

print(f"Aplicando AlignX en {len(matches)} coincidencias")

for match in matches:
    src_name = match['src_label']
    tgt_name = match['tgt_label']
    print(f"Match encontrado: {src_name} mapea con {tgt_name} (Confianza: {match['score']:.2f})")

# Generar reporte visual
engine.generate_report(matches)