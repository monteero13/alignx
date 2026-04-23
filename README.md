# AlignX: Multi-Strategy Ontology Alignment Engine

AlignX nace de la necesidad de resolver uno de los retos más complejos en la Web Semántica: la interoperabilidad de esquemas heterogéneos. En lugar de confiar en un único algoritmo, este framework orquestra un coro de mappers especializados que analizan las ontologías desde múltiples dimensiones.

La filosofía del proyecto es simple pero potente: ninguna señal es suficiente por sí sola, pero juntas son infalibles.

## AlignX | Lexical Perception Layer

En esta fase, dotamos a AlignX de capacidad de análisis morfológico. El sistema ahora puede "leer" y comparar las etiquetas de las entidades para encontrar similitudes textuales.

### Funcionalidades
* **Extracción Inteligente**: Navegación por grafos RDF para recuperar etiquetas (`rdfs:label`) y nombres de fragmentos de URI.
* **Fuzzy Matching**: Integración de algoritmos de distancia de edición para detectar coincidencias parciales, erratas y variaciones léxicas.
* **Normalización**: Preprocesamiento de texto para asegurar comparaciones consistentes entre diferentes fuentes.

> [!IMPORTANT]
> **Prerrequisito para la Capa Lógica**: La validación con HermiT requiere **Java (JRE)** instalado en el sistema.

### Stack Tecnológico
![RDFLib](https://img.shields.io/badge/RDFLib-Semantic_Web-red?style=flat-square)
![RapidFuzz](https://img.shields.io/badge/RapidFuzz-Fast_Matching-blue?style=flat-square)

```mermaid
graph TD
    OntoA["Ontología A"] -->|Extract Label A| LabelA(Pizza)
    OntoB["Ontología B"] -->|Extract Label B| LabelB(Pizaa)

    LabelA -- "Levenshtein Distance" --> Fuzz(RapidFuzz)
    LabelB -- "Levenshtein Distance" --> Fuzz

    Fuzz -- "Similarity Score" --> Matrix["Sim. Matrix (0.0 - 1.0)"]

    Matrix --> AlignEngine[AlignEngine]
```

---

## AlignX | Semantic Understanding Layer

Esta rama integra modelos de lenguaje avanzados (Transformers) para superar las limitaciones del análisis de texto plano. AlignX ahora entiende el contexto y el significado detrás de los términos.

### Capacidades Semánticas
* **BERT Embeddings**: Uso de modelos transformadores para proyectar conceptos en un espacio vectorial de alta dimensionalidad.
* **Multilingual Support**: Soporte nativo para alinear conceptos en diferentes idiomas (ej. "Vivienda" y "Housing").
* **Cosine Similarity**: Cálculo de cercanía semántica entre vectores, permitiendo identificar sinónimos y conceptos relacionados que no comparten raíz léxica.

### Stack Tecnológico
![HuggingFace](https://img.shields.io/badge/%F0%9F%A4%97%20Transformers-SBERT-yellow?style=flat-square)
![PyTorch](https://img.shields.io/badge/PyTorch-Deep_Learning-EE4C2C?style=flat-square&logo=pytorch)

```mermaid
graph TD
    OntoA_Label["Label A: Vivienda"] -->|Encode with BERT| EmbedA(Vector A)
    OntoB_Label["Label B: Housing"] -->|Encode with BERT| EmbedB(Vector B)

    EmbedA -- "Cosine Similarity" --> CosSim["util.cos_sim"]
    EmbedB -- "Cosine Similarity" --> CosSim

    CosSim -- "Similarity Score" --> Matrix["Sim. Matrix (0.0 - 1.0)"]

    Matrix --> AlignEngine[AlignEngine]
```

---

## AlignX | Structural & Topological Analysis

La capa estructural permite validar las alineaciones analizando la jerarquía de las ontologías. Al tratar las fuentes de datos como grafos, podemos confirmar un "match" basándonos en la posición de la entidad dentro de la taxonomía.

### Análisis de Grafo
* **Taxonomy Extraction**: Construcción de grafos dirigidos basados en relaciones `subClassOf`.
* **Neighborhood Similarity**: Evaluación de equivalencia mediante el análisis de ancestros y descendientes (padres e hijos).
* **Robustness**: Algoritmo optimizado para manejar ontologías fragmentadas o con múltiples raíces, evitando errores de navegación en grafos inconexos.

### Stack Tecnológico
![NetworkX](https://img.shields.io/badge/NetworkX-Graph_Theory-orange?style=flat-square)

```mermaid
graph TD
    subgraph OntoA["Ontología A"]
        ClassA_Parent[Parent A] --> ClassA[Class A]
        ClassA --> ClassA_Child1[Child A1]
        ClassA --> ClassA_Child2[Child A2]
    end

    subgraph OntoB["Ontología B"]
        ClassB_Parent[Parent B] --> ClassB[Class B]
        ClassB --> ClassB_Child1[Child B1]
        ClassB --> ClassB_Child2[Child B2]
        ClassB --> ClassB_Child3[Child B3]
    end

    ClassA -- "Compare Topology" --> Structural["Structural Mapper"]
    ClassB -- "Compare Topology" --> Structural

    Structural -- "Structural Score" --> Matrix["Sim. Matrix (0.0 - 1.0)"]

    Matrix --> AlignEngine[AlignEngine]
```

---

## AlignX | Meta-Matcher & Analysis Layer

El **Meta-Matcher** permite que AlignX sea autoconfigurable. En lugar de asignar pesos estáticos, el sistema realiza una inspección previa de las ontologías de entrada para determinar qué estrategia de alineación será más efectiva.

### Capacidades de Análisis
* **Label Density Scoring**: Evalúa la riqueza léxica de la ontología. Si predominan los identificadores opacos (ej. `ID_001`), el sistema prioriza el análisis topológico.
* **Dynamic Weighting**: Ajusta automáticamente los pesos del Ensemble para maximizar la precisión según el contexto del dataset.
* **Heurística Proactiva**: Reduce el coste computacional desactivando mappers pesados (como BERT) si la señal léxica es nula.

---

## AlignX | Stable Marriage Filter (Gale-Shapley)

Se introduce una capa de postprocesamiento crítico para garantizar alineaciones **1:1** de alta calidad, eliminando la redundancia y los falsos positivos múltiples.

### Optimización de Resultados
* **Algoritmo Gale-Shapley**: Implementación del modelo matemático de matrimonio estable para resolver conflictos de preferencia entre entidades.
* **Eliminación de Duplicados**: Asegura que cada concepto de la ontología origen se vincule con su pareja óptima en el destino, evitando mappings ambiguos.
* **Refinamiento de Confianza**: Combina el umbral de similitud con la estabilidad estructural del emparejamiento.

---

---

## Metodologías de Alineamiento

AlignX permite elegir entre dos filosofías de orquestación. Haz click para ver los detalles de cada una:

<details>
<summary><b>Opción 1: Ensemble Ponderado (Tradicional)</b></summary>

Es la metodología por defecto. Combina todos los mappers activos aplicando un peso a cada uno. El resultado es la suma ponderada de todas las señales.

*   **Ideal para**: Ontologías pequeñas o medianas donde se busca la máxima robustez combinando todas las dimensiones simultáneamente.
*   **Ventaja**: Evita descartes prematuros; todas las capas (Léxica, Semántica, Estructural) votan sobre cada par.
*   **Uso**:
    ```python
    engine.add_mapper(LevenshteinMapper, meta_analyzer=True)
    engine.add_mapper(SemanticMapper, meta_analyzer=True)
    matrix = engine.run() # Ejecución orquestada por MetaAnalyzer
    ```
</details>

<details>
<summary><b>Opción 2: Pipeline en Cascada (V3)</b></summary>

Una aproximación secuencial de alto rendimiento. Clasifica las entidades según su dificultad y aplica mappers pesados (BERT) solo donde es estrictamente necesario.

*   **Ideal para**: Grandes ontologías donde el rendimiento es crítico.
*   **Flujo**: 
    1. **Lexical**: Resuelve coincidencias obvias (>0.95).
    2. **Semantic**: Procesa el resto de entidades ambiguas mediante S-BERT.
    3. **Structural**: Refina y valida los resultados semánticos.
*   **Uso**:
    ```python
    engine.add_mapper(LevenshteinMapper)
    engine.add_mapper(SemanticMapper)
    # Procesa BERT solo para el subconjunto de entidades dudosas
    matrix = engine.run_cascaded(threshold_lex_safe=0.95)
    ```
</details>

---

## Exportación de Resultados
AlignX ahora soporta la exportación de alineaciones en formatos estándar de la industria:

*   **OAEI RDF/XML**: Compatible con la *Alignment API 1.0*.
*   **JSON**: Para integración sencilla en pipelines de datos.

```python
# Guardar en formato OAEI para validación externa
engine.save_alignment(matches, "reports/alignment.rdf", format="rdf")
```

---

## 🧠 Validación Lógica (V5)
Para asegurar que los mapeos no rompan la integridad de las ontologías, AlignX integra una capa de razonamiento automático basada en **Owlready2** y **HermiT**.

*   **Detección de Inconsistencias**: Fusiona las ontologías e identifica si los nuevos axiomas generan clases insatisfactibles.
*   **Aseguramiento de Calidad**: Ideal para despliegues en producción donde la consistencia lógica es innegociable.

```python
# Validar consistencia tras el alineamiento
validation = engine.validate_logic(matches)
if validation["success"]:
    print("Alineamiento lógicamente consistente")
```

---

## 🌐 Interfaz Web (V6)
AlignX cuenta ahora con una interfaz web moderna construida con **Next.js** y **FastAPI**, que permite gestionar todo el proceso de alineación visualmente.

### Funcionalidades
*   **Gestión de Archivos**: Sube tus ontologías y obtén resultados al instante.
*   **Personalización**: Elige metodología (Ensemble/Cascada) y umbrales desde la UI.
*   **Centro de Descargas**: Botones rápidos para exportar en **RDF/XML**, **JSON** y ver el reporte **HTML**.

### Cómo empezar
1.  **Inicia el Backend**: `uv run uvicorn alignx.api.main:app --reload`
2.  **Inicia el Frontend**: `cd frontend && npm run dev`
3.  **Accede a**: `http://localhost:3000`

---

## 🐳 Dockerization (V7)
Para un despliegue instantáneo sin preocuparse por las dependencias (Python, Node, Java), AlignX está completamente dockerizado.

### Requisitos
*   Docker y Docker Compose instalado.

### Despliegue con un solo comando
```bash
docker-compose up --build
```

Este comando:
1.  Levanta el **Backend** (FastAPI + JRE + HermiT).
2.  Levanta el **Frontend** (Next.js orientado a producción).
3.  Configura automáticamente la comunicación entre ambos.

Una vez listo, abre tu navegador en `http://localhost:3000`.
