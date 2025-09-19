# Dev Container base
FROM mcr.microsoft.com/devcontainers/base:ubuntu-22.04

ENV DEBIAN_FRONTEND=noninteractive

# Install Python, Node.js (LTS) + Java (OpenJDK 21) & build tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 python3-venv python3-pip python3-dev \
    openjdk-21-jdk maven \
    curl ca-certificates gnupg \
    postgresql-client \
    && curl -fsSL https://deb.nodesource.com/setup_lts.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && npm install -g npm@latest \
    && rm -rf /var/lib/apt/lists/*

# Virtual environment
RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --upgrade pip

# Install required Python packages (CPU optimized)
RUN /opt/venv/bin/pip install \
    "fastapi[standard]" \
    "pydantic" \
    "torch==2.3.0+cpu" -f https://download.pytorch.org/whl/cpu/torch_stable.html \
    "numpy" \
    "scipy" \
    \
    # The CAT simulator library
    "catsim" \
    \
    # The IRT calibration library for the offline script
    "girth" \
    "pandas" \
    \
    # Transformers + HuggingFace Hub
    "transformers" \
    "accelerate" \
    "huggingface-hub" \
    \
    # Sentence embeddings
    "sentence-transformers" \
    \
    # PDF handling
    "PyPDF2" \
    \
    # LlamaIndex components
    "llama-index-llms-huggingface" \
    "llama-index-embeddings-huggingface" \
    "llama-index-vector-stores-postgres" \
    \
    # Database
    "psycopg2-binary" \
    \
    # Env management
    "python-dotenv" \
    \
    # Misc NLP deps
    "protobuf" \
    "sentencepiece"

# Change ownership
RUN chown -R vscode:vscode /opt/venv

RUN ln -s /usr/bin/python3 /usr/bin/python

ENV PATH="/opt/venv/bin:$PATH"

WORKDIR /workspace
