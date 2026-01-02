use anyhow::Result;
use std::path::PathBuf;
use vipera::Configuration;

#[derive(serde::Deserialize, serde::Serialize, Clone, Default, Debug)]
pub struct Config {
    pub admins: Vec<Admin>,
    pub secret: String,
    pub db_path: Option<PathBuf>,
}

impl Config {
    pub fn new() -> Result<Self> {
        let mut config = Config::read_in_config().unwrap();
        if config.db_path.is_none() {
            config.db_path = Some(expanduser::expanduser("~/.config/lacuna/lacuna.db")?);
        }
        Ok(config)
    }
}

#[derive(serde::Deserialize, serde::Serialize, Clone, Debug)]
pub struct Admin {
    pub name: String,
    pub password: String,
}

impl vipera::Configuration for Config {
    fn vipera() -> vipera::Vipera {
        vipera::Vipera::new()
            .set_config_name("config.yaml")
            .add_config_path("~/.config/lacuna")
    }
}
