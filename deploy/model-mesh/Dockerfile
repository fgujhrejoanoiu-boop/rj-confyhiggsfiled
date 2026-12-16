FROM python:3.12-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends libgl1 libglib2.0-0 git libgomp1 \
    && rm -rf /var/lib/apt/lists/*
COPY --chown=10001:10001 . .
ARG TORCH_INDEX=https://download.pytorch.org/whl/cu130
RUN --mount=type=secret,id=ca,target=/etc/ssl/certs/ca-certificates.crt \
    python -m pip install --no-cache-dir torch torchvision --index-url "$TORCH_INDEX" \
    && python -m pip install --no-cache-dir -r requirements.txt \
    && COMFY_KITCHEN_BUILD_NO_CUDA=1 COMFY_KITCHEN_BUILD_NO_HIP=1 PIP_NO_CACHE_DIR=1 scripts/install_vendored.sh \
    && python -c "import app.model_mesh" \
    && mkdir /data && chown 10001:10001 /data
USER 10001:10001
ENV HOME=/data PYTHONDONTWRITEBYTECODE=1
EXPOSE 8080
CMD ["python", "main.py", "--offline", "--disable-all-custom-nodes", "--base-directory", "/data", "--listen", "0.0.0.0", "--port", "8080"]
