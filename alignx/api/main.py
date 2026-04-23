import logging
import os
import uuid
import shutil
from contextlib import asynccontextmanager
from typing import Dict, Any

from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sentence_transformers import SentenceTransformer

from alignx.core.engine import AlignEngine
from alignx.mappers.lexical import LevenshteinMapper
from alignx.mappers.semantic import SemanticMapper
from alignx.mappers.structural import StructuralMapper

logger = logging.getLogger("alignx")

# ---------------------------------------------------------------------------
# Format detection helpers
# ---------------------------------------------------------------------------
_EXT_TO_FORMAT = {
    ".owl": "xml",
    ".rdf": "xml",
    ".xml": "xml",
    ".ttl": "turtle",
    ".n3": "n3",
    ".jsonld": "json-ld",
    ".json": "json-ld",
}

def detect_rdf_format(filename: str) -> str:
    """Return the rdflib format string for a given filename extension."""
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    return _EXT_TO_FORMAT.get(ext, "xml")  # Default to xml/RDF


# ---------------------------------------------------------------------------
# Global Model Singleton — loaded ONCE at startup, injected into every job
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("[Startup] Cargando modelo BERT...")
    app.state.model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
    logger.info("[Startup] Modelo BERT listo.")
    yield
    del app.state.model

app = FastAPI(title="AlignX API", version="2.1.0", lifespan=lifespan)

# ---------------------------------------------------------------------------
# CORS — allow all origins for local-network access
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

TEMP_DIR = "temp"
REPORTS_DIR = "reports/api"
JOBS: Dict[str, Dict[str, Any]] = {}

os.makedirs(TEMP_DIR, exist_ok=True)
os.makedirs(REPORTS_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# Upload — chunked streaming, no memory limit
# ---------------------------------------------------------------------------
@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    file_id = str(uuid.uuid4())
    # Preserve the original extension so format detection works later
    original_name = file.filename or "ontology.owl"
    ext = original_name.rsplit(".", 1)[-1] if "." in original_name else "owl"
    file_path = os.path.join(TEMP_DIR, f"{file_id}.{ext}")

    # Stream from the upload to disk in 1 MB chunks — handles files of any size
    chunk_size = 1024 * 1024  # 1 MB chunks
    with open(file_path, "wb") as buffer:
        while True:
            chunk = await file.read(chunk_size)
            if not chunk:
                break
            buffer.write(chunk)

    return {
        "file_id": file_id,
        "file_path": file_path,
        "filename": original_name,
        "format": detect_rdf_format(original_name),
    }


# ---------------------------------------------------------------------------
# Alignment background job
# ---------------------------------------------------------------------------
def run_alignment_job(
    job_id: str, src: str, tgt: str, method: str, threshold: float,
    v_logic: bool, use_meta: bool = False, model=None, reasoner: str = "hermit"
):
    try:
        def update_status(stage, message):
            JOBS[job_id]["status"] = "processing"
            JOBS[job_id]["stage"] = stage
            JOBS[job_id]["message"] = message

        src_fmt = detect_rdf_format(src)
        tgt_fmt = detect_rdf_format(tgt)

        engine = AlignEngine(
            src, tgt,
            status_callback=update_status,
            model=model,
            src_format=src_fmt,
            tgt_format=tgt_fmt,
        )
        engine.add_mapper(LevenshteinMapper, meta_analyzer=(use_meta and method == "ensemble"))
        engine.add_mapper(SemanticMapper, meta_analyzer=(use_meta and method == "ensemble"))
        engine.add_mapper(StructuralMapper, meta_analyzer=(use_meta and method == "ensemble"))

        matrix = engine.run_cascaded() if method == "cascaded" else engine.run()
        matches = engine.get_results(matrix, threshold=threshold)

        logic_results = None
        if v_logic:
            logic_results = engine.validate_logic(matches, reasoner=reasoner)

        job_dir = os.path.join(REPORTS_DIR, job_id)
        os.makedirs(job_dir, exist_ok=True)

        # Export in all supported formats
        rdf_path   = os.path.join(job_dir, "alignment.rdf")
        json_path  = os.path.join(job_dir, "alignment.json")
        html_path  = os.path.join(job_dir, "report.html")
        ttl_path   = os.path.join(job_dir, "alignment.ttl")
        owl_path   = os.path.join(job_dir, "alignment.owl")

        engine.save_alignment(matches, rdf_path,  format="rdf")
        engine.save_alignment(matches, json_path, format="json")
        engine.save_alignment(matches, ttl_path,  format="turtle")
        engine.save_alignment(matches, owl_path,  format="owl")
        engine.generate_report(matches, html_path)

        JOBS[job_id].update({
            "status": "completed",
            "message": "Alineamiento completado con éxito.",
            "match_count": len(matches),
            "logic_validation": logic_results,
            "results": matches,
            "files": {
                "rdf":  f"/download/{job_id}/rdf",
                "json": f"/download/{job_id}/json",
                "html": f"/download/{job_id}/html",
                "ttl":  f"/download/{job_id}/ttl",
                "owl":  f"/download/{job_id}/owl",
            }
        })
    except Exception as e:
        logger.exception(f"Job {job_id} failed")
        JOBS[job_id].update({"status": "failed", "message": f"Error: {str(e)}"})


@app.post("/align")
async def align_ontologies(data: dict, background_tasks: BackgroundTasks):
    src       = data.get("source_path")
    tgt       = data.get("target_path")
    method    = data.get("methodology", "ensemble")
    threshold = float(data.get("threshold", 0.7))
    v_logic   = data.get("validate_logic", False)
    use_meta  = data.get("use_meta_analyzer", False)
    reasoner  = data.get("reasoner", "hermit")   # "hermit" | "pellet"

    if not src or not tgt or not os.path.exists(src) or not os.path.exists(tgt):
        raise HTTPException(status_code=400, detail="Archivos de ontología no encontrados.")

    job_id = str(uuid.uuid4())
    JOBS[job_id] = {
        "status": "pending", "stage": "initializing",
        "message": "Iniciando proceso...", "match_count": 0, "results": []
    }

    model = app.state.model
    background_tasks.add_task(
        run_alignment_job, job_id, src, tgt, method, threshold, v_logic, use_meta, model, reasoner
    )
    return {"job_id": job_id}


@app.get("/status/{job_id}")
async def get_job_status(job_id: str):
    if job_id not in JOBS:
        raise HTTPException(status_code=404, detail="Trabajo no encontrado.")
    return JOBS[job_id]


@app.get("/results/{job_id}")
async def get_job_results(job_id: str):
    if job_id not in JOBS:
        raise HTTPException(status_code=404, detail="Trabajo no encontrado.")
    if JOBS[job_id]["status"] != "completed":
        raise HTTPException(status_code=400, detail="El trabajo aún no ha terminado.")
    return JOBS[job_id]["results"]


@app.get("/download/{job_id}/{fmt}")
async def download_result(job_id: str, fmt: str):
    file_map = {
        "rdf":  "alignment.rdf",
        "json": "alignment.json",
        "html": "report.html",
        "ttl":  "alignment.ttl",
        "owl":  "alignment.owl",
    }
    if fmt not in file_map:
        raise HTTPException(status_code=400, detail=f"Formato '{fmt}' no soportado. Usa: {list(file_map.keys())}")
    file_path = os.path.join(REPORTS_DIR, job_id, file_map[fmt])
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Archivo no encontrado.")
    return FileResponse(file_path, filename=file_map[fmt])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
