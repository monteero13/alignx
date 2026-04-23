from owlready2 import get_ontology, sync_reasoner_hermit, sync_reasoner_pellet, World
import os
import shutil


class LogicalValidator:
    @staticmethod
    def validate(matches, source_path, target_path, reasoner: str = "hermit"):
        """
        Valida la consistencia lógica del alineamiento.

        Args:
            reasoner: "hermit" (default) | "pellet"
        """
        print(f"[Reasoning] Cargando ontologías para validación lógica con {reasoner.upper()}...")

        world = World()

        try:
            onto_src = world.get_ontology(f"file://{os.path.abspath(source_path)}").load()
            onto_tgt = world.get_ontology(f"file://{os.path.abspath(target_path)}").load()
        except Exception as e:
            print(f"[Reasoning] Error cargando ontologías: {e}")
            return {"inconsistent": [], "error": str(e), "success": False}

        # Inject alignment as equivalence axioms
        matches_applied = 0
        for match in matches:
            try:
                c_src = world.search_one(iri=match['src_uri'])
                c_tgt = world.search_one(iri=match['tgt_uri'])
                if c_src and c_tgt:
                    c_src.equivalent_to.append(c_tgt)
                    matches_applied += 1
            except Exception:
                continue

        print(f"[Reasoning] Aplicados {matches_applied} axiomas. Ejecutando {reasoner.upper()}...")

        # Check for Java (required by both reasoners)
        if not shutil.which("java"):
            msg = "Error: 'java' no encontrado. Instala un JRE para usar validación lógica."
            return {"inconsistent_uris": [], "error": msg, "success": False}

        # Dispatch to selected reasoner
        try:
            with onto_src:
                if reasoner == "pellet":
                    sync_reasoner_pellet(infer_property_values=True, infer_data_property_values=True)
                else:
                    sync_reasoner_hermit(infer_property_values=True)
        except Exception as e:
            print(f"[Reasoning] Error durante el razonamiento: {e}")
            return {"inconsistent_uris": [], "error": str(e), "success": False}

        # Collect unsatisfiable classes
        unsatisfiable = set()
        try:
            nothing = world.Nothing
            if nothing:
                for c in nothing.descendants():
                    if c != nothing:
                        unsatisfiable.add(c)
        except Exception:
            pass

        try:
            if hasattr(world, "inconsistent_classes"):
                for c in world.inconsistent_classes():
                    unsatisfiable.add(c)
        except Exception:
            pass

        try:
            nothing = world.search_one(iri="http://www.w3.org/2002/07/owl#Nothing")
            if nothing:
                for c in nothing.descendants():
                    if c != nothing:
                        unsatisfiable.add(c)
        except Exception:
            pass

        results = [str(c.iri) for c in unsatisfiable]
        print(f"[Reasoning] Validación completada. {len(results)} clases insatisfactibles.")

        return {
            "reasoner_used": reasoner,
            "inconsistent_uris": results,
            "success": len(results) == 0
        }
