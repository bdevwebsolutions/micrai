// Utility functions and helpers shared across modules
// This will be used for common functionality like AI service integrations,
// file handling, encryption, etc.

pub mod ai;
pub mod crypto;
pub mod file_utils;

// Re-export commonly used utilities
pub use ai::*;
pub use crypto::*;
pub use file_utils::*;
