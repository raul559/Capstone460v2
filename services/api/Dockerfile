# The SkinAI API with the model and expert system, for Google Cloud Run
# (ADR 0006, Milestone 9). Build from the repository root, which is the
# context (the API needs intelligence/ and models/ beside it):
#
#   docker build -f services/api/Dockerfile -t skinai-api .
#
# The image holds no secrets: DATABASE_URL, SUPABASE_SERVICE_ROLE_KEY and
# GEMINI_API_KEY come from the environment at run time (Secret Manager on
# Cloud Run). See docs/v2/DEVELOPMENT.md, "Deploy to Cloud Run".

# 3.12: CI's version; TensorFlow 2.20 supports up to 3.13.
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    TF_CPP_MIN_LOG_LEVEL=2

# Same layout as the repository: model_registry.py finds models/manifest.json
# two folders above intelligence/ml/.
WORKDIR /srv/skinai

# TensorFlow and the model first: the slowest layers, and they change least.
COPY intelligence/ intelligence/
RUN pip install -e "intelligence[inference]"

COPY models/manifest.json models/
COPY scripts/models/ scripts/models/
# Fails the build unless the file matches the manifest's SHA-256. The API
# checks it again when it loads the model.
RUN python scripts/models/download_model_artifact.py

COPY services/api/pyproject.toml services/api/
COPY services/api/app/ services/api/app/
COPY services/api/migrations/ services/api/migrations/
COPY services/api/alembic.ini services/api/
RUN pip install -e services/api

RUN useradd --create-home --uid 10001 skinai
USER skinai
WORKDIR /srv/skinai/services/api

# Cloud Run sets PORT. One worker: each worker would load its own copy of the
# model. Uvicorn opens the port only after startup has loaded the model, so
# Cloud Run sends no traffic to an instance that is still loading.
ENV PORT=8080
EXPOSE 8080
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port \"$PORT\""]
