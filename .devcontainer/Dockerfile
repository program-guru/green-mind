# Dev Container base
FROM mcr.microsoft.com/devcontainers/base:ubuntu-22.04

# Avoid prompts from apt
ENV DEBIAN_FRONTEND=noninteractive

# Install Python, Node.js (LTS) + Java (OpenJDK 17) & build tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 python3-venv \
    openjdk-21-jdk maven \
    curl ca-certificates gnupg \
    && curl -fsSL https://deb.nodesource.com/setup_lts.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/*

# This creates a virtual environment for the user,
# which avoids the "external management" error.
RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --upgrade pip

# Change ownership of the venv to the non-root 'vscode' user
RUN chown -R vscode:vscode /opt/venv

# Symlinks for convenience and consistency
RUN ln -s /usr/bin/python3 /usr/bin/python

# Add the new virtual environment to the PATH
ENV PATH="/opt/venv/bin:$PATH"

# Default workdir
WORKDIR /workspace