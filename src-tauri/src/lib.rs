use tauri::Manager;

mod database;
mod modules;
mod utils;

pub struct AppState {
    pub database: database::Database,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let app_handle = app.handle().clone();

            tauri::async_runtime::block_on(async move {
                // Get the app data directory
                let app_data_dir = app_handle
                    .path()
                    .app_data_dir()
                    .expect("Failed to get app data directory");

                // Ensure the directory exists
                tokio::fs::create_dir_all(&app_data_dir)
                    .await
                    .expect("Failed to create app data directory");

                // Set up database path
                let db_path = app_data_dir.join("notes.db");

                // Initialize database
                let database = database::init_database(&db_path)
                    .await
                    .expect("Failed to initialize database");

                println!("Database initialized at: {}", db_path.display());

                // Create app state
                let state = AppState { database };

                // Manage the state
                app_handle.manage(state);
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            modules::notes::create_note,
            modules::notes::get_note,
            modules::notes::get_all_notes,
            modules::notes::update_note,
            modules::notes::delete_note,
            modules::notes::search_notes,
            modules::notes::get_notes_count,
            modules::notes::get_recent_notes,
            modules::conversations::create_conversation,
            modules::conversations::get_conversation,
            modules::conversations::get_all_conversations,
            modules::conversations::update_conversation,
            modules::conversations::delete_conversation,
            modules::conversations::create_message,
            modules::conversations::get_conversation_messages,
            modules::conversations::get_conversations_count,
            modules::conversations::get_recent_conversations,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
