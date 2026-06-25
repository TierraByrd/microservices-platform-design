# Microservices Platform

A two-service application — React frontend + FastAPI backend — deployed to Kubernetes with a GitHub Actions CI/CD pipeline.

## Architecture

```
Browser → frontend (nginx, port 80)
               └─ /api/* → api-service (FastAPI, port 8000)
```

| Service  | Tech              | Image                                |
|----------|-------------------|--------------------------------------|
| frontend | React + Vite + nginx | ghcr.io/tierrabyrd/microservices-frontend |
| api      | Python + FastAPI  | ghcr.io/tierrabyrd/microservices-api      |

## Local development

### Option A — Docker Compose (no Kubernetes required)

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- API docs: http://localhost:8000/docs

### Option B — Vite dev server + FastAPI

```bash
# Terminal 1 — API
cd api
pip install -r requirements.txt
uvicorn app.main:app --reload

# Terminal 2 — Frontend (proxies /api/* to localhost:8000)
cd frontend
npm install
npm run dev
```

## Kubernetes (minikube / kind)

```bash
# Start cluster
minikube start          # or: kind create cluster

# Build images into the cluster's registry
eval $(minikube docker-env)
docker build -t ghcr.io/tierrabyrd/microservices-api:latest ./api
docker build -t ghcr.io/tierrabyrd/microservices-frontend:latest ./frontend

# Deploy
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/api/
kubectl apply -f k8s/frontend/

# Access frontend (minikube)
minikube service frontend-service -n microservices
```

Replace `tierrabyrd` with your GitHub username in the k8s deployment manifests.

## CI/CD (GitHub Actions)

| Trigger            | Jobs                                      |
|--------------------|-------------------------------------------|
| Pull request → main | `test-api` — pytest suite                |
| Push → main        | `test-api` → `build-and-push` → `deploy` |

**Required GitHub secrets for cluster deploy:**

| Secret       | Value                                          |
|--------------|------------------------------------------------|
| `KUBECONFIG` | Base64-encoded kubeconfig (`base64 ~/.kube/config`) |

The `GITHUB_TOKEN` secret is automatic — no setup needed for ghcr.io pushes.

## Running tests locally

```bash
cd api
pip install -r requirements.txt pytest httpx
pytest tests/ -v
```
