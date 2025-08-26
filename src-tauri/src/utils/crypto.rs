// Cryptographic utilities for hashing, encryption, etc.

use std::collections::hash_map::DefaultHasher;
use std::hash::{Hash, Hasher};

pub fn hash_string(input: &str) -> String {
    let mut hasher = DefaultHasher::new();
    input.hash(&mut hasher);
    format!("{:x}", hasher.finish())
}

// Future implementations could include:
// - Encryption/decryption for sensitive data
// - Key derivation functions
// - Secure random generation
