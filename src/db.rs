use std::sync::{Arc, Mutex};

use anyhow::Result;
use rusqlite::Connection;
use sea_query::{ColumnDef, Expr, Query, SqliteQueryBuilder, Table, extension::sqlite::SqliteExpr};

use crate::{
    config::Config,
    model::{Image, SearchQuery, UpdateRequest},
};

pub struct Db {
    pub conn: Connection,
}

impl Db {
    pub fn new(config: &Config) -> Result<Arc<Mutex<Self>>> {
        let conn = Connection::open(config.db_path.as_ref().unwrap())?;
        let db = Arc::new(Mutex::new(Self { conn }));
        db.lock().unwrap().create_if_not_exists()?;
        Ok(db)
    }

    pub fn create_if_not_exists(&self) -> Result<()> {
        let sql = Table::create()
            .table("image")
            .if_not_exists()
            .col(ColumnDef::new("id").text().primary_key().not_null())
            .col(ColumnDef::new("hash").text().not_null())
            .col(ColumnDef::new("content").text().not_null())
            .col(ColumnDef::new("name").text().not_null())
            .col(ColumnDef::new("extension").text().not_null())
            .col(ColumnDef::new("public").boolean().not_null())
            .col(ColumnDef::new("checking").boolean().not_null())
            .col(ColumnDef::new("bin").boolean().not_null())
            .to_string(SqliteQueryBuilder);
        self.conn.execute(&sql, ())?;
        Ok(())
    }

    pub fn insert(&self, image: &Image) -> Result<()> {
        let sql = Query::insert()
            .into_table("image")
            .columns([
                "id",
                "hash",
                "content",
                "name",
                "extension",
                "public",
                "checking",
                "bin",
            ])
            .values_panic([
                image.id.clone().into(),
                image.hash.clone().into(),
                image.content.clone().into(),
                image.name.clone().into(),
                image.extension.clone().into(),
                image.public.into(),
                image.checking.into(),
                image.bin.into(),
            ])
            .to_string(SqliteQueryBuilder);
        self.conn.execute(&sql, ())?;
        Ok(())
    }

    pub fn delete(&self, id: &str) -> Result<()> {
        let sql = Query::delete()
            .from_table("image")
            .and_where(Expr::col("id").eq(id))
            .to_string(SqliteQueryBuilder);
        self.conn.execute(&sql, ())?;
        Ok(())
    }

    pub fn search(&self, query: &SearchQuery) -> Result<Vec<Image>> {
        let mut sql = Query::select();

        sql.columns([
            "id",
            "hash",
            "name",
            "extension",
            "public",
            "checking",
            "bin",
        ])
        .from("image");

        if let Some(id) = &query.id {
            sql.and_where(Expr::col("id").glob(id));
        }

        if let Some(name) = &query.name {
            sql.and_where(Expr::col("name").glob(name));
        }

        if let Some(extension) = &query.extension {
            sql.and_where(Expr::col("extension").glob(extension));
        }

        if let Some(public) = query.public {
            sql.and_where(Expr::col("public").eq(public));
        }

        if let Some(checking) = query.checking {
            sql.and_where(Expr::col("checking").eq(checking));
        }

        if let Some(bin) = query.bin {
            sql.and_where(Expr::col("bin").eq(bin));
        }

        let sql = sql.to_string(SqliteQueryBuilder);

        let images = self
            .conn
            .prepare(&sql)?
            .query_map([], |row| {
                Ok(Image {
                    id: Some(row.get(0)?),
                    hash: Some(row.get(1)?),
                    content: None,
                    name: Some(row.get(2)?),
                    extension: Some(row.get(3)?),
                    public: Some(row.get(4)?),
                    checking: Some(row.get(5)?),
                    bin: Some(row.get(6)?),
                })
            })?
            .flatten()
            .collect();

        Ok(images)
    }

    pub fn get(&self, id: &str) -> Result<Image> {
        let mut sql = Query::select();

        sql.columns(["content", "public", "checking", "bin"])
            .from("image")
            .and_where(Expr::col("id").eq(id));

        let sql = sql.to_string(SqliteQueryBuilder);

        let image = self.conn.prepare(&sql)?.query_one([], |row| {
            Ok(Image {
                content: Some(row.get(0)?),
                public: Some(row.get(1)?),
                checking: Some(row.get(2)?),
                bin: Some(row.get(3)?),
                ..Default::default()
            })
        })?;

        Ok(image)
    }

    pub fn update(&self, req: &UpdateRequest) -> Result<()> {
        let mut sql = Query::update();

        sql.table("image")
            .values(
                req.values()
                    .into_iter()
                    .map(|v| (v.0.leak() as &'static str, v.1))
                    .collect::<Vec<_>>(),
            )
            .and_where(Expr::col("id").eq(&req.id));

        let sql = sql.to_string(SqliteQueryBuilder);

        let _ = self.conn.execute(&sql, [])?;
        Ok(())
    }
}
