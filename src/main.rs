use actix_web::{get, App, HttpResponse, HttpServer, Responder};
use serde::Serialize;
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Serialize)]
struct HealthResponse { status: &'static str, timestamp: u64 }

#[derive(Serialize)]
struct InfoResponse {
    app: &'static str,
    version: &'static str,
    language: &'static str,
    environment: String,
    timestamp: u64,
}

#[derive(Serialize)]
struct MetricsResponse { uptime_seconds: u64, timestamp: u64, version: &'static str }

fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs()
}

static START: std::sync::OnceLock<u64> = std::sync::OnceLock::new();

#[get("/health")]
async fn health() -> impl Responder {
    HttpResponse::Ok().json(HealthResponse { status: "ok", timestamp: now() })
}

#[get("/api/info")]
async fn api_info() -> impl Responder {
    HttpResponse::Ok().json(InfoResponse {
        app: "devops-v3",
        version: env!("CARGO_PKG_VERSION"),
        language: "Rust + Actix-web",
        environment: std::env::var("APP_ENV").unwrap_or_else(|_| "production".into()),
        timestamp: now(),
    })
}

#[get("/api/metrics")]
async fn api_metrics() -> impl Responder {
    let start = START.get_or_init(now);
    HttpResponse::Ok().json(MetricsResponse {
        uptime_seconds: now() - start,
        timestamp: now(),
        version: env!("CARGO_PKG_VERSION"),
    })
}

#[get("/")]
async fn index() -> impl Responder {
    let ts    = now();
    let env   = std::env::var("APP_ENV").unwrap_or_else(|_| "production".into());
    let ver   = env!("CARGO_PKG_VERSION");

    let html = format!(include_str!("template.html"), ts=ts, env=env, version=ver);
    HttpResponse::Ok().content_type("text/html; charset=utf-8").body(html)
}

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    START.get_or_init(now);
    let port: u16 = std::env::var("PORT")
        .unwrap_or_else(|_| "8080".into())
        .parse().unwrap_or(8080);
    println!("Listening on 0.0.0.0:{port}");
    HttpServer::new(|| {
        App::new()
            .service(index)
            .service(health)
            .service(api_info)
            .service(api_metrics)
    })
    .bind(("0.0.0.0", port))?.run().await
}
