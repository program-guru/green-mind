# Dev Container base
FROM mcr.microsoft.com/devcontainers/base:ubuntu-22.04

# Avoid prompts from apt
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

# This creates a virtual environment for the user,
# which avoids the "external management" error.
RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --upgrade pip

# Ensure pip is at the latest stable version
RUN /opt/venv/bin/pip install --upgrade pip

# Install required Python packages
RUN /opt/venv/bin/pip install \
    # Core web framework
    "fastapi[standard]==0.117.1" \
    "pydantic==2.11.9" \
    "torch==2.8.0" \
    "numpy==2.2.6" \
    "scipy==1.15.3" \
    \
    # The IRT calibration library for the offline script
    "girth==0.8.0" \
    "pandas==2.3.3" \
    \
    # Transformers + Accelerate + HuggingFace Hub
    "transformers==4.56.2" \
    "accelerate==1.10.1" \
    "huggingface-hub==0.35.1" \
    \
    # Model compression / quantization (GPU-only)
    "bitsandbytes==0.47.0" \
    "peft==0.17.1" \
    \
    # Sentence embeddings
    "sentence-transformers==5.1.1" \
    \
    # PDF handling
    "PyPDF2==3.0.1" \
    \
    # LlamaIndex components (kept in sync with 0.6.x APIs)
    "llama-index-llms-huggingface==0.6.1" \
    "llama-index-embeddings-huggingface==0.6.1" \
    "llama-index-vector-stores-postgres==0.6.8" \
    \
    # Database
    "psycopg2-binary==2.9.10" \
    \
    # Env management
    "python-dotenv==1.1.1" \
    \
    # Misc NLP deps
    "protobuf==6.32.1" \
    "sentencepiece==0.2.1" \
    "nltk==3.9.2" \
    "spacy==3.8.7" \
    "wordcloud==1.9.4" \
    \
    # Torch's custom kernel library
    "triton==3.4.0" \
    \
    # HTTP client
    "httpx==0.28.1"

# Change ownership of the venv to the non-root 'vscode' user
RUN chown -R vscode:vscode /opt/venv

# Symlinks for convenience and consistency
RUN ln -s /usr/bin/python3 /usr/bin/python

# Add the new virtual environment to the PATH
ENV PATH="/opt/venv/bin:$PATH"

# Default workdir
WORKDIR /workspace