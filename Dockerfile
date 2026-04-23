# Use Python 3.13 slim for a lightweight base
FROM python:3.13-slim

# Install system dependencies: JRE for HermiT reasoner and build tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    default-jre-headless \
    curl \
    build-essential \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Install UV for fast dependency management
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Set working directory
WORKDIR /app

# Copy dependency files and metadata first for better caching
# pyproject.toml references README.md, so we need it early
COPY pyproject.toml uv.lock README.md ./

# Create a placeholder for the alignx package so uv sync doesn't fail
# when trying to build the project during the sync step
RUN mkdir alignx && touch alignx/__init__.py

# Install dependencies strictly from lockfile
# We skip installing the project itself in this step to cache dependencies
RUN uv sync --frozen --no-cache --no-install-project

# Now copy the actual application code
COPY alignx/ ./alignx/

# Final sync to install the alignx package itself
RUN uv sync --frozen --no-cache

# Create directories for reports and temp files
RUN mkdir -p reports temp

# Expose the FastAPI port
EXPOSE 8000

# Start the application
CMD ["uv", "run", "uvicorn", "alignx.api.main:app", "--host", "0.0.0.0", "--port", "8000"]
