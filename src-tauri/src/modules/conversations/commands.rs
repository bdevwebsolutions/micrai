use super::database;
use super::models::*;
use crate::AppState;
use tauri::State;

#[tauri::command]
pub async fn create_conversation(
    state: State<'_, AppState>,
    request: CreateConversationRequest,
) -> Result<Conversation, String> {
    database::create_conversation(&state.database, request)
        .await
        .map_err(|e| format!("Failed to create conversation: {}", e))
}

#[tauri::command]
pub async fn get_conversation(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<Conversation>, String> {
    database::get_conversation_by_id(&state.database, &id)
        .await
        .map_err(|e| format!("Failed to get conversation: {}", e))
}

#[tauri::command]
pub async fn get_all_conversations(
    state: State<'_, AppState>,
) -> Result<Vec<ConversationResponse>, String> {
    database::get_all_conversations(&state.database)
        .await
        .map_err(|e| format!("Failed to get conversations: {}", e))
}

#[tauri::command]
pub async fn update_conversation(
    state: State<'_, AppState>,
    request: UpdateConversationRequest,
) -> Result<Option<Conversation>, String> {
    database::update_conversation(&state.database, request)
        .await
        .map_err(|e| format!("Failed to update conversation: {}", e))
}

#[tauri::command]
pub async fn delete_conversation(state: State<'_, AppState>, id: String) -> Result<bool, String> {
    database::delete_conversation(&state.database, &id)
        .await
        .map_err(|e| format!("Failed to delete conversation: {}", e))
}

#[tauri::command]
pub async fn create_message(
    state: State<'_, AppState>,
    request: CreateMessageRequest,
) -> Result<Message, String> {
    database::create_message(&state.database, request)
        .await
        .map_err(|e| format!("Failed to create message: {}", e))
}

#[tauri::command]
pub async fn get_conversation_messages(
    state: State<'_, AppState>,
    conversation_id: String,
) -> Result<Vec<Message>, String> {
    database::get_messages_by_conversation(&state.database, &conversation_id)
        .await
        .map_err(|e| format!("Failed to get messages: {}", e))
}

#[tauri::command]
pub async fn get_conversations_count(state: State<'_, AppState>) -> Result<i64, String> {
    database::get_conversations_count(&state.database)
        .await
        .map_err(|e| format!("Failed to get conversations count: {}", e))
}

#[tauri::command]
pub async fn get_recent_conversations(
    state: State<'_, AppState>,
    limit: i64,
) -> Result<Vec<ConversationResponse>, String> {
    database::get_recent_conversations(&state.database, limit)
        .await
        .map_err(|e| format!("Failed to get recent conversations: {}", e))
}
