use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Note {
    pub id: String,
    pub title: String,
    pub content: String,         // JSON string for rich text content
    pub content_text: String,    // Plain text for search
    pub embedding: Option<Vec<u8>>, // Serialized embedding vector (BLOB)
    pub metadata: String,        // JSON string for tags, categories, etc.
    pub ai_analysis: String,     // JSON string for AI-generated insights
    pub version: i64,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub deleted_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CreateNoteRequest {
    pub title: String,
    pub content: String,
    pub content_text: String,
    pub metadata: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateNoteRequest {
    pub id: String,
    pub title: Option<String>,
    pub content: Option<String>,
    pub content_text: Option<String>,
    pub metadata: Option<String>,
    pub ai_analysis: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NoteResponse {
    pub id: String,
    pub title: String,
    pub content: String,
    pub content_text: String,
    pub metadata: String,
    pub ai_analysis: String,
    pub version: i64,
    pub created_at: String,
    pub updated_at: String,
}

impl From<Note> for NoteResponse {
    fn from(note: Note) -> Self {
        Self {
            id: note.id,
            title: note.title,
            content: note.content,
            content_text: note.content_text,
            metadata: note.metadata,
            ai_analysis: note.ai_analysis,
            version: note.version,
            created_at: note.created_at.to_rfc3339(),
            updated_at: note.updated_at.to_rfc3339(),
        }
    }
}
