#![feature(try_find)]

mod api;
mod config;
mod db;
mod model;
mod util;

use std::sync::{Arc, Mutex};

use anyhow::Result;
use axum::{
    Router,
    body::Body,
    extract::DefaultBodyLimit,
    handler::HandlerWithoutStateExt,
    http::{Method, Response, StatusCode, Uri, header},
    response::IntoResponse,
    routing::{get, post},
};
use include_dir::{Dir, include_dir};
use tower_http::{
    cors::{Any, CorsLayer},
    trace::TraceLayer,
};
use tracing::info;

use crate::{config::Config, db::Db};

#[derive(Clone)]
struct App {
    config: Config,
    db: Arc<Mutex<Db>>,
}

impl App {
    fn new() -> Result<Arc<Self>> {
        let config = Config::new()?;
        let db = Db::new(&config)?;
        let app = Self { config, db };
        Ok(Arc::new(app))
    }
}

static STATIC_DIR: Dir<'_> = include_dir!("$CARGO_MANIFEST_DIR/web/dist");

async fn static_handler(uri: Uri) -> impl IntoResponse {
    let path = uri.path().trim_start_matches('/');
    let path = if path.is_empty() { "index.html" } else { path };
    match STATIC_DIR.get_file(path) {
        None => {
            if let Some(index) = STATIC_DIR.get_file("index.html") {
                Response::builder()
                    .status(StatusCode::OK)
                    .header(header::CONTENT_TYPE, "text/html")
                    .body(Body::from(index.contents()))
                    .unwrap()
            } else {
                StatusCode::NOT_FOUND.into_response()
            }
        }
        Some(file) => {
            let mime = mime_guess::from_path(path).first_or_octet_stream();
            Response::builder()
                .status(StatusCode::OK)
                .header(header::CONTENT_TYPE, mime.as_ref())
                .body(Body::from(file.contents()))
                .unwrap()
        }
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt()
        .with_max_level(tracing::Level::DEBUG)
        .init();

    let app = App::new()?;

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods([Method::GET, Method::POST])
        .allow_headers([
            axum::http::header::AUTHORIZATION,
            axum::http::header::CONTENT_TYPE,
        ]);

    let router = Router::new()
        .route("/api/login", post(api::login))
        .route("/api/upload", post(api::upload))
        .route("/api/delete", post(api::delete))
        .route("/api/update", post(api::update))
        .route("/api/search", get(api::search))
        .route("/api/userinfo", get(api::userinfo))
        .route("/i/{id}", get(api::get))
        .fallback_service(static_handler.into_service())
        .layer(TraceLayer::new_for_http())
        .layer(cors)
        .layer(DefaultBodyLimit::disable())
        .with_state(app);

    axum_anyhow::set_expose_errors(true);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8000").await?;
    info!("start listening on http://0.0.0.0:8000 ...");
    axum::serve(listener, router).await?;
    Ok(())
}
