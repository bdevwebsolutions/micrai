// File handling utilities

use anyhow::{Context, Result};
use std::path::Path;

pub async fn ensure_directory_exists(path: &Path) -> Result<()> {
    if !path.exists() {
        tokio::fs::create_dir_all(path)
            .await
            .context("Failed to create directory")?;
    }
    Ok(())
}

pub async fn read_file_to_string(path: &Path) -> Result<String> {
    tokio::fs::read_to_string(path)
        .await
        .context("Failed to read file")
}

pub async fn write_string_to_file(path: &Path, content: &str) -> Result<()> {
    if let Some(parent) = path.parent() {
        ensure_directory_exists(parent).await?;
    }
    
    tokio::fs::write(path, content)
        .await
        .context("Failed to write file")
}
