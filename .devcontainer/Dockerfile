# Dev Container base
FROM mcr.microsoft.com/devcontainers/base:ubuntu-22.04

# Avoid prompts from apt
ENV DEBIAN_FRONTEND=noninteractive

# Install Python, Node.js (LTS) + Java (OpenJDK 21) & build tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 python3-venv python3-pip \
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
    "fastapi[standard]>=0.113.0,<0.114.0" \
    "pydantic>=2.7.0,<3.0.0" \
    "torch>=2.2.1,<2.3.0" \
    "transformers>=4.38.2,<4.39.0" \
    "bitsandbytes>=0.41.3,<0.42.0" \
    "accelerate>=0.27.2,<0.28.0" \
    "psycopg2-binary>=2.9.9,<2.10.0" \
    "sentence-transformers>=2.3.1,<2.4.0" \
    "pypdf>=4.0.1,<4.1.0" \
    "llama-index-llms-huggingface>=0.1.4,<0.2.0" \
    "llama-index-embeddings-huggingface>=0.1.5,<0.2.0" \
    "llama-index-vector-stores-postgres>=0.1.3,<0.2.0"

# Change ownership of the venv to the non-root 'vscode' user
RUN chown -R vscode:vscode /opt/venv

# Symlinks for convenience and consistency
RUN ln -s /usr/bin/python3 /usr/bin/python

# Add the new virtual environment to the PATH
ENV PATH="/opt/venv/bin:$PATH"

# Default workdir
WORKDIR /workspace