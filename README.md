# devops-v3

Rust + Actix-web application deployed with Docker, GitHub Actions CI/CD, and Koyeb for cloud hosting. Final project for SO2 at Universidad Mariano Galvez.

**Live:** https://devops-v3.koyeb.app

---

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Rust + Actix-web 4 |
| Containerization | Docker (multi-stage build) |
| Orchestration | Docker Swarm |
| Reverse proxy | Nginx |
| Database | PostgreSQL 16 |
| CI/CD | GitHub Actions |
| Registry | Docker Hub |
| Cloud | Koyeb (free tier) |
| Monitoring | Prometheus + Grafana |

## Architecture

```
Client
  └── Nginx :80
        └── Actix-web :8080
              └── PostgreSQL :5432

GitHub → Actions → Docker Hub → Koyeb
```

## Local setup

```bash
git clone https://github.com/Joseph-S03/devops-v3.git
cd devops-v3
docker compose up -d
```

App: `http://localhost` — Grafana: `http://localhost:3000` (admin/admin123)

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Dashboard |
| GET | `/health` | Health check |
| GET | `/api/info` | System information |
| GET | `/api/metrics` | Runtime metrics |

## CI/CD

Three-stage pipeline on every push to `main`: build + test → publish to Docker Hub → deploy to Koyeb.

Required secrets: `DOCKER_USERNAME`, `DOCKER_TOKEN`, `KOYEB_SERVICE_ID`, `KOYEB_API_KEY`, `KOYEB_APP_URL`.

---

Universidad Mariano Galvez de Guatemala — Sistemas Operativos II — 2025
