use anyhow::Result;
use chrono::Utc;
use sqlx::{Pool, Row, Sqlite};
use uuid::Uuid;

use super::models::*;

pub async fn run_migrations(pool: &Pool<Sqlite>) -> Result<()> {
    // Create conversations table
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS conversations (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            deleted_at TEXT
        )
        "#,
    )
    .execute(pool)
    .await?;

    // Create messages table
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            conversation_id TEXT NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
        )
        "#,
    )
    .execute(pool)
    .await?;

    // Create indexes for better performance
    sqlx::query(
        "CREATE INDEX IF NOT EXISTS idx_conversations_created_at ON conversations(created_at)",
    )
    .execute(pool)
    .await?;

    sqlx::query(
        "CREATE INDEX IF NOT EXISTS idx_conversations_updated_at ON conversations(updated_at)",
    )
    .execute(pool)
    .await?;

    sqlx::query(
        "CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id)",
    )
    .execute(pool)
    .await?;

    sqlx::query("CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at)")
        .execute(pool)
        .await?;

    Ok(())
}

pub async fn create_conversation(
    pool: &Pool<Sqlite>,
    request: CreateConversationRequest,
) -> Result<Conversation> {
    let id = Uuid::new_v4().to_string();
    let now = Utc::now();

    let conversation = sqlx::query_as::<_, Conversation>(
        "INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?) RETURNING *"
    )
    .bind(&id)
    .bind(&request.title)
    .bind(now)
    .bind(now)
    .fetch_one(pool)
    .await?;

    Ok(conversation)
}

pub async fn get_conversation_by_id(pool: &Pool<Sqlite>, id: &str) -> Result<Option<Conversation>> {
    let conversation = sqlx::query_as::<_, Conversation>(
        "SELECT * FROM conversations WHERE id = ? AND deleted_at IS NULL",
    )
    .bind(id)
    .fetch_optional(pool)
    .await?;

    Ok(conversation)
}

pub async fn get_all_conversations(pool: &Pool<Sqlite>) -> Result<Vec<ConversationResponse>> {
    let rows = sqlx::query(
        r#"
        SELECT 
            c.*,
            COUNT(m.id) as message_count,
            MAX(m.created_at) as last_message_at
        FROM conversations c
        LEFT JOIN messages m ON c.id = m.conversation_id
        WHERE c.deleted_at IS NULL
        GROUP BY c.id
        ORDER BY COALESCE(MAX(m.created_at), c.updated_at) DESC
        "#,
    )
    .fetch_all(pool)
    .await?;

    let mut conversations = Vec::new();
    for row in rows {
        let conversation = ConversationResponse {
            id: row.get("id"),
            title: row.get("title"),
            created_at: row.get("created_at"),
            updated_at: row.get("updated_at"),
            message_count: row.get("message_count"),
            last_message_at: row.get("last_message_at"),
        };
        conversations.push(conversation);
    }

    Ok(conversations)
}

pub async fn update_conversation(
    pool: &Pool<Sqlite>,
    request: UpdateConversationRequest,
) -> Result<Option<Conversation>> {
    let now = Utc::now();

    let mut query_parts = Vec::new();
    let mut bindings = Vec::new();

    if let Some(title) = &request.title {
        query_parts.push("title = ?");
        bindings.push(title.as_str());
    }

    if query_parts.is_empty() {
        return get_conversation_by_id(pool, &request.id).await;
    }

    query_parts.push("updated_at = ?");
    let now_str = now.to_rfc3339();
    bindings.push(now_str.as_str());

    let query = format!(
        "UPDATE conversations SET {} WHERE id = ? AND deleted_at IS NULL",
        query_parts.join(", ")
    );

    bindings.push(&request.id);

    let mut query_builder = sqlx::query(&query);
    for binding in bindings {
        query_builder = query_builder.bind(binding);
    }

    query_builder.execute(pool).await?;

    get_conversation_by_id(pool, &request.id).await
}

pub async fn delete_conversation(pool: &Pool<Sqlite>, id: &str) -> Result<bool> {
    let now = Utc::now();

    let result =
        sqlx::query("UPDATE conversations SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL")
            .bind(now)
            .bind(id)
            .execute(pool)
            .await?;

    Ok(result.rows_affected() > 0)
}

pub async fn create_message(pool: &Pool<Sqlite>, request: CreateMessageRequest) -> Result<Message> {
    let id = Uuid::new_v4().to_string();
    let now = Utc::now();

    // Update conversation's updated_at timestamp
    sqlx::query("UPDATE conversations SET updated_at = ? WHERE id = ?")
        .bind(now)
        .bind(&request.conversation_id)
        .execute(pool)
        .await?;

    let message = sqlx::query_as::<_, Message>(
        "INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, ?, ?, ?) RETURNING *"
    )
    .bind(&id)
    .bind(&request.conversation_id)
    .bind(&request.role)
    .bind(&request.content)
    .bind(now)
    .fetch_one(pool)
    .await?;

    Ok(message)
}

pub async fn get_messages_by_conversation(
    pool: &Pool<Sqlite>,
    conversation_id: &str,
) -> Result<Vec<Message>> {
    let messages = sqlx::query_as::<_, Message>(
        "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC",
    )
    .bind(conversation_id)
    .fetch_all(pool)
    .await?;

    Ok(messages)
}

pub async fn get_conversations_count(pool: &Pool<Sqlite>) -> Result<i64> {
    let row = sqlx::query("SELECT COUNT(*) as count FROM conversations WHERE deleted_at IS NULL")
        .fetch_one(pool)
        .await?;

    Ok(row.get("count"))
}

pub async fn get_recent_conversations(
    pool: &Pool<Sqlite>,
    limit: i64,
) -> Result<Vec<ConversationResponse>> {
    let rows = sqlx::query(
        r#"
        SELECT 
            c.*,
            COUNT(m.id) as message_count,
            MAX(m.created_at) as last_message_at
        FROM conversations c
        LEFT JOIN messages m ON c.id = m.conversation_id
        WHERE c.deleted_at IS NULL
        GROUP BY c.id
        ORDER BY COALESCE(MAX(m.created_at), c.updated_at) DESC
        LIMIT ?
        "#,
    )
    .bind(limit)
    .fetch_all(pool)
    .await?;

    let mut conversations = Vec::new();
    for row in rows {
        let conversation = ConversationResponse {
            id: row.get("id"),
            title: row.get("title"),
            created_at: row.get("created_at"),
            updated_at: row.get("updated_at"),
            message_count: row.get("message_count"),
            last_message_at: row.get("last_message_at"),
        };
        conversations.push(conversation);
    }

    Ok(conversations)
}
