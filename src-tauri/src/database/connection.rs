use anyhow::{Context, Result};
use sqlx::{sqlite::SqlitePoolOptions, Pool, Sqlite};
use std::path::Path;

pub type Database = Pool<Sqlite>;

pub async fn init_database(db_path: &Path) -> Result<Database> {
    println!("Initializing database at: {}", db_path.display());

    // Ensure the parent directory exists
    if let Some(parent) = db_path.parent() {
        println!("Creating directory: {}", parent.display());
        tokio::fs::create_dir_all(parent)
            .await
            .context("Failed to create database directory")?;
        println!("Directory created successfully");
    }

    // Convert path to string and create SQLite URL
    let db_path_str = db_path.to_string_lossy();
    let database_url = format!("sqlite:{}?mode=rwc", db_path_str); // rwc = read-write-create

    println!("Connecting to database with URL: {}", database_url);

    let pool = SqlitePoolOptions::new()
        .max_connections(10)
        .connect(&database_url)
        .await
        .context("Failed to connect to database")?;

    // Run all module migrations
    run_migrations(&pool).await?;

    Ok(pool)
}

async fn run_migrations(pool: &Database) -> Result<()> {
    println!("Running database migrations...");

    // Run notes module migrations
    crate::modules::notes::database::run_migrations(pool).await?;
    
    // Run conversations module migrations
    crate::modules::conversations::database::run_migrations(pool).await?;

    // Create shared tables
    create_shared_tables(pool).await?;

    println!("Database migrations completed successfully");
    Ok(())
}

async fn create_shared_tables(pool: &Database) -> Result<()> {
    // Create AI cache table for shared use across modules
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS ai_cache (
            id TEXT PRIMARY KEY,
            input_hash TEXT UNIQUE NOT NULL,
            service_type TEXT NOT NULL,
            module_name TEXT NOT NULL,
            input_data TEXT NOT NULL,
            ai_response TEXT NOT NULL,
            expires_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        "#,
    )
    .execute(pool)
    .await
    .context("Failed to create ai_cache table")?;

    sqlx::query("CREATE INDEX IF NOT EXISTS idx_ai_cache_hash ON ai_cache(input_hash)")
        .execute(pool)
        .await
        .context("Failed to create ai_cache hash index")?;

    sqlx::query("CREATE INDEX IF NOT EXISTS idx_ai_cache_expires ON ai_cache(expires_at)")
        .execute(pool)
        .await
        .context("Failed to create ai_cache expires index")?;

    sqlx::query("CREATE INDEX IF NOT EXISTS idx_ai_cache_module ON ai_cache(module_name)")
        .execute(pool)
        .await
        .context("Failed to create ai_cache module index")?;

    // Create settings table for global app settings
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS app_settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            module_name TEXT,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        "#,
    )
    .execute(pool)
    .await
    .context("Failed to create app_settings table")?;

    sqlx::query("CREATE INDEX IF NOT EXISTS idx_app_settings_module ON app_settings(module_name)")
        .execute(pool)
        .await
        .context("Failed to create app_settings module index")?;

    Ok(())
}
