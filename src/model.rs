use anyhow::{Context, Result};
use base64::Engine;
use sea_query::SimpleExpr;
use serde_with::skip_serializing_none;

#[skip_serializing_none]
#[derive(Debug, serde::Deserialize, serde::Serialize, Clone, Default)]
pub struct Image {
    pub id: Option<String>,
    pub hash: Option<String>,
    pub content: Option<String>,
    pub name: Option<String>,
    pub extension: Option<String>,
    pub public: Option<bool>,
    pub checking: Option<bool>,
    pub bin: Option<bool>,
}

impl Image {
    pub fn get_raw_content(&self) -> Result<Vec<u8>> {
        let content = self
            .content
            .as_ref()
            .unwrap()
            .split_once(',')
            .context("invalid base64")?
            .1;
        let data = base64::engine::general_purpose::STANDARD.decode(content)?;
        Ok(data)
    }

    pub fn get_content_type(&self) -> Result<String> {
        let content_type = self
            .content
            .as_ref()
            .unwrap()
            .split_once(',')
            .context("invalid base64")?
            .0
            .split_once(':')
            .context("invalid base64")?
            .1
            .to_owned();
        Ok(content_type)
    }
}

#[derive(Clone, serde::Deserialize)]
pub struct LoginRequest {
    pub username: String,
    pub password: String,
}

#[derive(Clone, serde::Serialize)]
pub struct LoginResponse {
    pub code: u32,
    pub msg: String,
    pub token: String,
}

#[derive(Clone, serde::Deserialize)]
pub struct UploadRequest {
    pub content: String,
    pub name: String,
    pub extension: String,
    pub public: bool,
    pub checking: bool,
}

#[derive(Clone, serde::Serialize)]
pub struct UploadResponse {
    pub code: u32,
    pub msg: String,
    pub id: String,
}

#[derive(Clone, serde::Deserialize)]
pub struct DeleteRequest {
    pub id: String,
}

#[derive(Clone, serde::Serialize)]
pub struct DeleteResponse {
    pub code: u32,
    pub msg: String,
}

#[derive(Clone, serde::Deserialize)]
pub struct SearchQuery {
    pub name: Option<String>,
    pub extension: Option<String>,
    pub id: Option<String>,
    pub public: Option<bool>,
    pub checking: Option<bool>,
    pub bin: Option<bool>,
}

#[derive(Clone, serde::Serialize)]
pub struct SearchResponse {
    pub code: u32,
    pub msg: String,
    pub images: Vec<Image>,
}

#[derive(Clone, serde::Deserialize)]
pub struct UpdateRequest {
    pub id: String,
    pub name: Option<String>,
    pub public: Option<bool>,
    pub checking: Option<bool>,
    pub bin: Option<bool>,
}

impl UpdateRequest {
    pub fn values(&self) -> Vec<(String, SimpleExpr)> {
        vec![
            self.name.clone().map(|v| ("name".to_owned(), v.into())),
            self.public.map(|v| ("public".to_owned(), v.into())),
            self.checking.map(|v| ("checking".to_owned(), v.into())),
            self.bin.map(|v| ("bin".to_owned(), v.into())),
        ]
        .into_iter()
        .flatten() // 自动过滤掉 None，解包 Some
        .collect()
    }
}

#[derive(Clone, serde::Serialize)]
pub struct UpdateResponse {
    pub code: u32,
    pub msg: String,
}

#[skip_serializing_none]
#[derive(Clone, serde::Serialize)]
pub struct UserInfoResponse {
    pub code: u32,
    pub msg: String,
    pub logined: bool,
    pub username: Option<String>,
}
