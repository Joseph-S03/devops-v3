FROM rust:slim-bookworm AS builder

WORKDIR /app
COPY Cargo.toml ./
COPY src/ ./src/

RUN cargo build --release

FROM debian:bookworm-slim

RUN useradd --create-home appuser
WORKDIR /app
COPY --from=builder /app/target/release/devops-v3 .
RUN chown appuser:appuser devops-v3
USER appuser

ENV APP_ENV=production PORT=8080

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD wget -qO- http://localhost:8080/health | grep -q "ok" || exit 1

CMD ["./devops-v3"]
