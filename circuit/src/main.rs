//! ZK Lottery Circuit — runs inside the SP1 zkVM on Fermah
//!
//! Private inputs:  seed (32 bytes), commits (Vec<[u8;32]>)
//! Public outputs:  winner_index, seed_hash, commits_root
//!
//! Build:
//!   cd circuit && cargo prove build
//! Test locally:
//!   cargo prove test

#![no_main]
sp1_zkvm::entrypoint!(main);

use sha2::{Sha256, Digest};

pub fn main() {
    // ── Read private inputs ──────────────────────────────────────────────────
    let seed: [u8; 32]         = sp1_zkvm::io::read();
    let commits: Vec<[u8; 32]> = sp1_zkvm::io::read();

    let n = commits.len() as u64;
    assert!(n > 0, "no players in round");

    // ── Derive winner from seed (deterministic, unpredictable) ───────────────
    // Use first 8 bytes of seed as a u64, mod player count.
    // In production use a proper VRF or DRAND output as seed.
    let seed_u64 = u64::from_le_bytes(seed[..8].try_into().unwrap());
    let winner_index = seed_u64 % n;

    // ── Hash seed for public verifiability ───────────────────────────────────
    let seed_hash: [u8; 32] = Sha256::digest(seed).into();

    // ── Merkle root of all commits (simplified: hash-of-hashes) ─────────────
    // In production use a proper binary Merkle tree (e.g. rs-merkle crate).
    let mut h = Sha256::new();
    for c in &commits {
        h.update(c);
    }
    let commits_root: [u8; 32] = h.finalize().into();

    // ── Sanity checks ────────────────────────────────────────────────────────
    // Verify each commit is a valid 32-byte hash (non-zero).
    for (i, c) in commits.iter().enumerate() {
        assert!(*c != [0u8; 32], "commit {i} is zero — invalid");
    }

    // ── Commit public outputs (go into the proof's public inputs) ────────────
    sp1_zkvm::io::commit(&winner_index);
    sp1_zkvm::io::commit(&seed_hash);
    sp1_zkvm::io::commit(&commits_root);
}
