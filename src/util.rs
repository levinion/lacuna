use std::collections::BTreeMap;

use anyhow::{Context, Result, bail};
use base64::Engine;
use chrono::Utc;
use hmac::{Hmac, Mac};
use sha2::{Digest, Sha256};

use jwt::VerifyWithKey;

use crate::{App, config::Admin};

/// the result is a base64-string
pub fn sha256(data: &[u8]) -> Result<String> {
    let mut hasher = sha2::Sha256::new();
    hasher.update(data);
    let mut buf = String::new();
    base64::engine::general_purpose::STANDARD.encode_string(hasher.finalize(), &mut buf);
    Ok(buf)
}

pub fn check_auth(app: &App, token: &str) -> anyhow::Result<Admin> {
    if !token.starts_with("Bearer ") {
        bail!("invalid auth");
    }
    let token = token.replace("Bearer ", "");
    let key: Hmac<Sha256> = Hmac::new_from_slice(app.config.secret.as_bytes())?;
    let claims: BTreeMap<String, String> = token.verify_with_key(&key).context("invalid auth")?;
    let exp = claims.get("exp").context("invalid auth")?.parse::<i64>()?;
    if exp <= Utc::now().timestamp() {
        bail!("invalid auth");
    }
    let sub = claims.get("sub").context("invalid auth")?;
    let admin = app
        .config
        .admins
        .iter()
        .find(|&admin| &admin.name == sub)
        .context("invalid auth")?;

    Ok(admin.to_owned())
}
