import json
from rdflib import Graph, URIRef, Literal, Namespace, RDF

# Standard namespaces for Alignment API (OAEI)
ALIGN = Namespace("http://knowledgeweb.semanticweb.org/heterogeneity/alignment#")


class AlignmentWriter:
    @staticmethod
    def _build_graph(results, source_uri, target_uri) -> Graph:
        """Build an rdflib Graph from alignment results (shared by all RDF serializers)."""
        g = Graph()
        g.bind("align", ALIGN)

        alignment = URIRef("")
        g.add((alignment, RDF.type, ALIGN.Alignment))
        g.add((alignment, ALIGN.xml, Literal("yes")))
        g.add((alignment, ALIGN.level, Literal("0")))
        g.add((alignment, ALIGN.type, Literal("**")))
        g.add((alignment, ALIGN.onto1, URIRef(source_uri)))
        g.add((alignment, ALIGN.onto2, URIRef(target_uri)))

        for i, match in enumerate(results):
            cell_node = URIRef(f"cell_{i}")
            map_node  = URIRef(f"map_{i}")

            g.add((alignment, ALIGN.map, map_node))
            g.add((map_node,  ALIGN.Cell, cell_node))
            g.add((cell_node, ALIGN.entity1,  URIRef(match['src_uri'])))
            g.add((cell_node, ALIGN.entity2,  URIRef(match['tgt_uri'])))
            g.add((cell_node, ALIGN.measure,  Literal(match['score'])))
            g.add((cell_node, ALIGN.relation, Literal("=")))

        return g

    # ------------------------------------------------------------------
    # RDF/XML  (default, OAEI-compatible)
    # ------------------------------------------------------------------
    @staticmethod
    def to_rdf(results, source_uri, target_uri, output_path):
        g = AlignmentWriter._build_graph(results, source_uri, target_uri)
        g.serialize(destination=output_path, format="xml")
        return output_path

    # ------------------------------------------------------------------
    # Turtle (.ttl)
    # ------------------------------------------------------------------
    @staticmethod
    def to_turtle(results, source_uri, target_uri, output_path):
        g = AlignmentWriter._build_graph(results, source_uri, target_uri)
        g.serialize(destination=output_path, format="turtle")
        return output_path

    # ------------------------------------------------------------------
    # OWL/XML — same structure as RDF/XML but with .owl extension;
    # rdflib uses "xml" format. We write the OAEI alignment cells as
    # owl:equivalentClass axioms for broader tool compatibility.
    # ------------------------------------------------------------------
    @staticmethod
    def to_owl(results, source_uri, target_uri, output_path):
        from rdflib import OWL
        g = Graph()
        g.bind("owl", OWL)
        g.bind("align", ALIGN)

        for match in results:
            src = URIRef(match['src_uri'])
            tgt = URIRef(match['tgt_uri'])
            g.add((src, OWL.equivalentClass, tgt))
            g.add((src, ALIGN.measure, Literal(match['score'])))

        g.serialize(destination=output_path, format="xml")
        return output_path

    # ------------------------------------------------------------------
    # JSON
    # ------------------------------------------------------------------
    @staticmethod
    def to_json(results, output_path):
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(results, f, indent=4, ensure_ascii=False)
        return output_path

    # ------------------------------------------------------------------
    # Unified dispatcher used by engine.save_alignment()
    # ------------------------------------------------------------------
    @staticmethod
    def write(results, source_uri, target_uri, output_path, format: str):
        fmt = format.lower()
        if fmt in ("rdf", "xml", "rdf/xml"):
            return AlignmentWriter.to_rdf(results, source_uri, target_uri, output_path)
        elif fmt in ("turtle", "ttl"):
            return AlignmentWriter.to_turtle(results, source_uri, target_uri, output_path)
        elif fmt in ("owl",):
            return AlignmentWriter.to_owl(results, source_uri, target_uri, output_path)
        elif fmt == "json":
            return AlignmentWriter.to_json(results, output_path)
        else:
            raise ValueError(f"Formato de exportación no soportado: {format}")
