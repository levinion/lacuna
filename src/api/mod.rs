use std::{collections::BTreeMap, sync::Arc};

use anyhow::{Context, anyhow};
use axum::{
    Json,
    extract::{Path, Query, State},
    http::{HeaderMap, header},
    response::IntoResponse,
};
use axum_anyhow::ApiResult;
use base64::Engine;
use chrono::{Duration, Utc};
use hmac::{Hmac, Mac};
use jwt::SignWithKey;
use sha2::Sha256;

use crate::{
    App,
    model::{
        DeleteRequest, DeleteResponse, Image, LoginRequest, LoginResponse, SearchQuery,
        SearchResponse, UpdateRequest, UpdateResponse, UploadRequest, UploadResponse,
        UserInfoResponse,
    },
    util::{check_auth, sha256},
};

pub async fn login(
    State(app): State<Arc<App>>,
    Json(req): Json<LoginRequest>,
) -> ApiResult<Json<LoginResponse>> {
    let admin = app
        .config
        .admins
        .iter()
        .find(|&admin| admin.name == req.username);

    if admin.is_none() || admin.as_ref().unwrap().password != req.password {
        return Err(anyhow!("User not exists or incorrect password").into());
    }

    let key: Hmac<Sha256> = Hmac::new_from_slice(app.config.secret.as_bytes())?;
    let mut claims = BTreeMap::new();
    claims.insert("sub", req.username);
    claims.insert(
        "exp",
        (Utc::now() + Duration::days(7)).timestamp().to_string(),
    );
    let token = claims.sign_with_key(&key)?;

    let code = 200;
    let msg = "success".to_owned();
    Ok(Json(LoginResponse { code, msg, token }))
}

pub async fn upload(
    State(app): State<Arc<App>>,
    headers: HeaderMap,
    Json(req): Json<UploadRequest>,
) -> ApiResult<Json<UploadResponse>> {
    let _ = check_auth(
        &app,
        headers.get("Authorization").context("no auth")?.to_str()?,
    )?;

    let content = req.content.split_once(',').context("invalid base64")?.1;
    let data = base64::engine::general_purpose::STANDARD.decode(content)?;
    let hash = sha256(&data)?;

    let id: String = uuid::Uuid::new_v4().into();

    let image = Image {
        id: Some(id.clone()),
        hash: Some(hash.clone()),
        content: Some(req.content),
        name: Some(req.name),
        extension: Some(req.extension),
        public: Some(req.public),
        checking: Some(req.checking),
        bin: Some(false),
    };

    app.db.lock().unwrap().insert(&image)?;

    let code = 200;
    let msg = "success".to_owned();

    Ok(Json(UploadResponse { code, msg, id }))
}

pub async fn delete(
    State(app): State<Arc<App>>,
    headers: HeaderMap,
    Json(req): Json<DeleteRequest>,
) -> ApiResult<Json<DeleteResponse>> {
    let _ = check_auth(
        &app,
        headers.get("Authorization").context("no auth")?.to_str()?,
    )?;

    app.db.lock().unwrap().delete(&req.id)?;

    let code = 200;
    let msg = "success".to_owned();
    Ok(Json(DeleteResponse { code, msg }))
}

pub async fn update(
    State(app): State<Arc<App>>,
    headers: HeaderMap,
    Json(req): Json<UpdateRequest>,
) -> ApiResult<Json<UpdateResponse>> {
    let _ = check_auth(
        &app,
        headers.get("Authorization").context("no auth")?.to_str()?,
    )?;

    app.db.lock().unwrap().update(&req)?;

    let code = 200;
    let msg = "success".to_owned();
    Ok(Json(UpdateResponse { code, msg }))
}

pub async fn search(
    State(app): State<Arc<App>>,
    headers: HeaderMap,
    Query(mut query): Query<SearchQuery>,
) -> ApiResult<Json<SearchResponse>> {
    let authed = headers
        .get("Authorization")
        .and_then(|t| t.to_str().ok())
        .and_then(|t| check_auth(&app, t).ok())
        .is_some();
    if !authed {
        if Some(false) == query.public || Some(true) == query.bin {
            let code = 200;
            let msg = "success".to_owned();
            let images = vec![];
            return Ok(Json(SearchResponse { code, msg, images }));
        }
        query.public = Some(true);
        query.bin = Some(false);
    }
    let code = 200;
    let msg = "success".to_owned();
    let images = app.db.lock().unwrap().search(&query)?;
    Ok(Json(SearchResponse { code, msg, images }))
}

pub async fn get(
    State(app): State<Arc<App>>,
    headers: HeaderMap,
    Path(id): Path<String>,
) -> ApiResult<impl IntoResponse> {
    let authed = headers
        .get("Authorization")
        .and_then(|t| t.to_str().ok())
        .and_then(|t| check_auth(&app, t).ok())
        .is_some();
    let image = app.db.lock().unwrap().get(&id)?;
    if !authed && image.bin.as_ref().unwrap().to_owned() {
        return Err(anyhow!("image not exists"))?;
    }
    if !authed
        && image.checking.as_ref().unwrap().to_owned()
        && !image.public.as_ref().unwrap().to_owned()
    {
        return Err(anyhow!("no auth"))?;
    }
    let raw = image.get_raw_content()?;
    Ok(([(header::CONTENT_TYPE, image.get_content_type()?)], raw).into_response())
}

pub async fn userinfo(
    State(app): State<Arc<App>>,
    headers: HeaderMap,
) -> ApiResult<Json<UserInfoResponse>> {
    let admin = headers
        .get("Authorization")
        .and_then(|t| t.to_str().ok())
        .and_then(|t| check_auth(&app, t).ok());
    match admin {
        Some(admin) => {
            let code = 200;
            let msg = "success".to_owned();
            Ok(Json(UserInfoResponse {
                code,
                msg,
                logined: true,
                username: Some(admin.name.clone()),
            }))
        }
        None => {
            let code = 200;
            let msg = "success".to_owned();
            Ok(Json(UserInfoResponse {
                code,
                msg,
                logined: false,
                username: None,
            }))
        }
    }
}
