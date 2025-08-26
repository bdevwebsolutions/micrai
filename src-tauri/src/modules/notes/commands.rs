use super::{
    database,
    models::{CreateNoteRequest, NoteResponse, UpdateNoteRequest},
};
use crate::AppState;
use tauri::State;

#[tauri::command]
pub async fn create_note(
    state: State<'_, AppState>,
    request: CreateNoteRequest,
) -> Result<NoteResponse, String> {
    let pool = &state.database;

    match database::create_note(pool, request).await {
        Ok(note) => Ok(NoteResponse::from(note)),
        Err(e) => {
            eprintln!("Error creating note: {}", e);
            Err(format!("Failed to create note: {}", e))
        }
    }
}

#[tauri::command]
pub async fn get_note(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<NoteResponse>, String> {
    let pool = &state.database;

    match database::get_note_by_id(pool, &id).await {
        Ok(Some(note)) => Ok(Some(NoteResponse::from(note))),
        Ok(None) => Ok(None),
        Err(e) => {
            eprintln!("Error fetching note: {}", e);
            Err(format!("Failed to fetch note: {}", e))
        }
    }
}

#[tauri::command]
pub async fn get_all_notes(state: State<'_, AppState>) -> Result<Vec<NoteResponse>, String> {
    let pool = &state.database;

    match database::get_all_notes(pool).await {
        Ok(notes) => {
            let responses: Vec<NoteResponse> = notes.into_iter().map(NoteResponse::from).collect();
            Ok(responses)
        }
        Err(e) => {
            eprintln!("Error fetching notes: {}", e);
            Err(format!("Failed to fetch notes: {}", e))
        }
    }
}

#[tauri::command]
pub async fn update_note(
    state: State<'_, AppState>,
    request: UpdateNoteRequest,
) -> Result<Option<NoteResponse>, String> {
    let pool = &state.database;

    match database::update_note(pool, request).await {
        Ok(Some(note)) => Ok(Some(NoteResponse::from(note))),
        Ok(None) => Ok(None),
        Err(e) => {
            eprintln!("Error updating note: {}", e);
            Err(format!("Failed to update note: {}", e))
        }
    }
}

#[tauri::command]
pub async fn delete_note(state: State<'_, AppState>, id: String) -> Result<bool, String> {
    let pool = &state.database;

    match database::delete_note(pool, &id).await {
        Ok(success) => Ok(success),
        Err(e) => {
            eprintln!("Error deleting note: {}", e);
            Err(format!("Failed to delete note: {}", e))
        }
    }
}

#[tauri::command]
pub async fn search_notes(
    state: State<'_, AppState>,
    query: String,
) -> Result<Vec<NoteResponse>, String> {
    let pool = &state.database;

    match database::search_notes(pool, &query).await {
        Ok(notes) => {
            let responses: Vec<NoteResponse> = notes.into_iter().map(NoteResponse::from).collect();
            Ok(responses)
        }
        Err(e) => {
            eprintln!("Error searching notes: {}", e);
            Err(format!("Failed to search notes: {}", e))
        }
    }
}

#[tauri::command]
pub async fn get_notes_count(state: State<'_, AppState>) -> Result<i64, String> {
    let pool = &state.database;

    match database::get_notes_count(pool).await {
        Ok(count) => Ok(count),
        Err(e) => {
            eprintln!("Error getting notes count: {}", e);
            Err(format!("Failed to get notes count: {}", e))
        }
    }
}

#[tauri::command]
pub async fn get_recent_notes(
    state: State<'_, AppState>,
    limit: i64,
) -> Result<Vec<NoteResponse>, String> {
    let pool = &state.database;

    match database::get_recent_notes(pool, limit).await {
        Ok(notes) => {
            let responses: Vec<NoteResponse> = notes.into_iter().map(NoteResponse::from).collect();
            Ok(responses)
        }
        Err(e) => {
            eprintln!("Error fetching recent notes: {}", e);
            Err(format!("Failed to fetch recent notes: {}", e))
        }
    }
}
