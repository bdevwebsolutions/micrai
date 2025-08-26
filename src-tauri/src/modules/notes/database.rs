use anyhow::{Context, Result};
use chrono::Utc;
use sqlx::Row;
use uuid::Uuid;

use super::models::{CreateNoteRequest, Note, UpdateNoteRequest};
use crate::database::Database;

pub async fn run_migrations(pool: &Database) -> Result<()> {
    // Create notes table
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS notes (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            content_text TEXT NOT NULL,
            embedding BLOB,
            metadata TEXT DEFAULT '{}',
            ai_analysis TEXT DEFAULT '{}',
            version INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            deleted_at DATETIME NULL
        )
        "#,
    )
    .execute(pool)
    .await
    .context("Failed to create notes table")?;

    // Create indexes
    sqlx::query("CREATE INDEX IF NOT EXISTS idx_notes_content_text ON notes(content_text)")
        .execute(pool)
        .await
        .context("Failed to create content_text index")?;

    sqlx::query("CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at)")
        .execute(pool)
        .await
        .context("Failed to create created_at index")?;

    sqlx::query("CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at)")
        .execute(pool)
        .await
        .context("Failed to create updated_at index")?;

    // Recreate FTS table with stable schema and backfill from existing notes
    sqlx::query("DROP TABLE IF EXISTS notes_fts")
        .execute(pool)
        .await
        .context("Failed to drop existing FTS table")?;

    sqlx::query(
        r#"
        CREATE VIRTUAL TABLE notes_fts USING fts5(
            note_id UNINDEXED, title, content_text
        )
        "#,
    )
    .execute(pool)
    .await
    .context("Failed to create FTS table")?;

    // Backfill FTS content from current notes
    sqlx::query(
        r#"
        INSERT INTO notes_fts(note_id, title, content_text)
        SELECT id, title, content_text FROM notes WHERE deleted_at IS NULL
        "#,
    )
    .execute(pool)
    .await
    .context("Failed to backfill FTS table")?;

    println!("Notes module migrations completed");
    Ok(())
}

// CRUD Operations

/// Create a new note
pub async fn create_note(pool: &Database, request: CreateNoteRequest) -> Result<Note> {
    let id = Uuid::new_v4().to_string();
    let now = Utc::now();
    let metadata = request.metadata.unwrap_or_else(|| "{}".to_string());

    let note = sqlx::query_as::<_, Note>(
        r#"
        INSERT INTO notes (id, title, content, content_text, metadata, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        RETURNING id, title, content, content_text, embedding, metadata, ai_analysis, version, created_at, updated_at, deleted_at
        "#
    )
    .bind(&id)
    .bind(&request.title)
    .bind(&request.content)
    .bind(&request.content_text)
    .bind(&metadata)
    .bind(now)
    .bind(now)
    .fetch_one(pool)
    .await
    .context("Failed to create note")?;

    // Update FTS table
    sqlx::query("INSERT INTO notes_fts(note_id, title, content_text) VALUES (?, ?, ?)")
        .bind(&note.id)
        .bind(&note.title)
        .bind(&note.content_text)
        .execute(pool)
        .await
        .context("Failed to update FTS table")?;

    Ok(note)
}

/// Get a note by ID
pub async fn get_note_by_id(pool: &Database, id: &str) -> Result<Option<Note>> {
    let note = sqlx::query_as::<_, Note>(
        "SELECT id, title, content, content_text, embedding, metadata, ai_analysis, version, created_at, updated_at, deleted_at FROM notes WHERE id = ? AND deleted_at IS NULL"
    )
    .bind(id)
    .fetch_optional(pool)
    .await
    .context("Failed to fetch note")?;

    Ok(note)
}

/// Get all notes (non-deleted)
pub async fn get_all_notes(pool: &Database) -> Result<Vec<Note>> {
    let notes = sqlx::query_as::<_, Note>(
        "SELECT id, title, content, content_text, embedding, metadata, ai_analysis, version, created_at, updated_at, deleted_at FROM notes WHERE deleted_at IS NULL ORDER BY updated_at DESC"
    )
    .fetch_all(pool)
    .await
    .context("Failed to fetch notes")?;

    Ok(notes)
}

/// Update a note
pub async fn update_note(pool: &Database, request: UpdateNoteRequest) -> Result<Option<Note>> {
    let existing_note = get_note_by_id(pool, &request.id).await?;

    if existing_note.is_none() {
        return Ok(None);
    }

    let now = Utc::now();

    // Build the update query dynamically based on provided fields
    let mut query = "UPDATE notes SET updated_at = ?, version = version + 1".to_string();

    if request.title.is_some() {
        query.push_str(", title = ?");
    }
    if request.content.is_some() {
        query.push_str(", content = ?");
    }
    if request.content_text.is_some() {
        query.push_str(", content_text = ?");
    }
    if request.metadata.is_some() {
        query.push_str(", metadata = ?");
    }
    if request.ai_analysis.is_some() {
        query.push_str(", ai_analysis = ?");
    }

    query.push_str(" WHERE id = ?");

    let mut query_builder = sqlx::query(&query);
    query_builder = query_builder.bind(now);

    if let Some(title) = &request.title {
        query_builder = query_builder.bind(title);
    }
    if let Some(content) = &request.content {
        query_builder = query_builder.bind(content);
    }
    if let Some(content_text) = &request.content_text {
        query_builder = query_builder.bind(content_text);
    }
    if let Some(metadata) = &request.metadata {
        query_builder = query_builder.bind(metadata);
    }
    if let Some(ai_analysis) = &request.ai_analysis {
        query_builder = query_builder.bind(ai_analysis);
    }

    query_builder = query_builder.bind(&request.id);

    let result = query_builder
        .execute(pool)
        .await
        .context("Failed to update note")?;

    if result.rows_affected() == 0 {
        return Ok(None);
    }

    // Update FTS table if title or content_text changed
    if request.title.is_some() || request.content_text.is_some() {
        let updated_note = get_note_by_id(pool, &request.id).await?;
        if let Some(note) = &updated_note {
            // Update FTS table: delete and re-insert
            sqlx::query("DELETE FROM notes_fts WHERE note_id = ?")
                .bind(&note.id)
                .execute(pool)
                .await
                .context("Failed to delete from FTS table")?;

            sqlx::query("INSERT INTO notes_fts(note_id, title, content_text) VALUES (?, ?, ?)")
                .bind(&note.id)
                .bind(&note.title)
                .bind(&note.content_text)
                .execute(pool)
                .await
                .context("Failed to re-insert into FTS table")?;
        }
        return Ok(updated_note);
    }

    // Return updated note
    get_note_by_id(pool, &request.id).await
}

/// Delete a note (soft delete)
pub async fn delete_note(pool: &Database, id: &str) -> Result<bool> {
    let now = Utc::now();

    let result = sqlx::query("UPDATE notes SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL")
        .bind(now)
        .bind(id)
        .execute(pool)
        .await
        .context("Failed to delete note")?;

    if result.rows_affected() > 0 {
        // Remove from FTS table
        sqlx::query("DELETE FROM notes_fts WHERE note_id = ?")
            .bind(id)
            .execute(pool)
            .await
            .context("Failed to remove from FTS table")?;

        Ok(true)
    } else {
        Ok(false)
    }
}

/// Search notes using full-text search
pub async fn search_notes(pool: &Database, query: &str) -> Result<Vec<Note>> {
    let notes = sqlx::query_as::<_, Note>(
        r#"
        SELECT n.id, n.title, n.content, n.content_text, n.embedding, n.metadata, n.ai_analysis, n.version, n.created_at, n.updated_at, n.deleted_at
        FROM notes n
        INNER JOIN notes_fts fts ON n.id = fts.note_id
        WHERE notes_fts MATCH ? AND n.deleted_at IS NULL
        ORDER BY bm25(notes_fts) DESC
        "#
    )
    .bind(query)
    .fetch_all(pool)
    .await
    .context("Failed to search notes")?;

    Ok(notes)
}

/// Get notes count
pub async fn get_notes_count(pool: &Database) -> Result<i64> {
    let row = sqlx::query("SELECT COUNT(*) as count FROM notes WHERE deleted_at IS NULL")
        .fetch_one(pool)
        .await
        .context("Failed to get notes count")?;

    let count: i64 = row.get("count");
    Ok(count)
}

/// Get recent notes (last 10)
pub async fn get_recent_notes(pool: &Database, limit: i64) -> Result<Vec<Note>> {
    let notes = sqlx::query_as::<_, Note>(
        "SELECT id, title, content, content_text, embedding, metadata, ai_analysis, version, created_at, updated_at, deleted_at FROM notes WHERE deleted_at IS NULL ORDER BY updated_at DESC LIMIT ?"
    )
    .bind(limit)
    .fetch_all(pool)
    .await
    .context("Failed to fetch recent notes")?;

    Ok(notes)
}
