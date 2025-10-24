module secret_notes::secret_note {
    use std::string::String;
    use sui::event;

    // ===== Error Codes =====
    const EAlreadyViewed: u64 = 1;
    const ENoteExpired: u64 = 2;
    const ENotOwner: u64 = 3;
    const EInvalidExpiration: u64 = 4;

    // ===== Structs =====
    
    /// SecretNote object that stores encrypted content
    /// Can only be viewed once before being marked as viewed
    public struct SecretNote has key, store {
        id: UID,
        owner: address,
        encrypted_content: vector<u8>,
        created_at: u64,
        expires_at: u64,
        is_viewed: bool,
    }

    // ===== Events =====
    
    /// Emitted when a new secret note is created
    public struct NoteCreated has copy, drop {
        note_id: ID,
        owner: address,
        created_at: u64,
        expires_at: u64,
    }

    /// Emitted when a note is revealed/viewed
    public struct NoteRevealed has copy, drop {
        note_id: ID,
        viewer: address,
        timestamp: u64,
    }

    /// Emitted when a note is deleted
    public struct NoteDeleted has copy, drop {
        note_id: ID,
        deleted_by: address,
    }

    // ===== Public Functions =====
    
    /// Create a new secret note with encrypted content
    /// The note will be transferred to the sender
    #[allow(lint(self_transfer))]
    public entry fun create_secret_note(
        encrypted_content: vector<u8>,
        expires_at: u64,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        let current_time = tx_context::epoch_timestamp_ms(ctx);
        
        // Validate expiration time
        assert!(expires_at > current_time, EInvalidExpiration);
        
        let note_id = object::new(ctx);
        let note_id_copy = object::uid_to_inner(&note_id);
        
        let note = SecretNote {
            id: note_id,
            owner: sender,
            encrypted_content,
            created_at: current_time,
            expires_at,
            is_viewed: false,
        };

        // Emit creation event
        event::emit(NoteCreated {
            note_id: note_id_copy,
            owner: sender,
            created_at: current_time,
            expires_at,
        });

        // Transfer note to sender
        transfer::public_transfer(note, sender);
    }

    /// Reveal the note content (marks it as viewed)
    /// This function doesn't return the content directly, 
    /// frontend will read it from the object
    public entry fun reveal_note(
        note: &mut SecretNote,
        ctx: &mut TxContext
    ) {
        let current_time = tx_context::epoch_timestamp_ms(ctx);
        let viewer = tx_context::sender(ctx);
        
        // Check if note has already been viewed
        assert!(!note.is_viewed, EAlreadyViewed);
        
        // Check if note has expired
        assert!(current_time < note.expires_at, ENoteExpired);
        
        // Mark as viewed
        note.is_viewed = true;
        
        // Emit reveal event
        event::emit(NoteRevealed {
            note_id: object::uid_to_inner(&note.id),
            viewer,
            timestamp: current_time,
        });
    }

    /// Delete a note (only owner can delete)
    public entry fun delete_note(
        note: SecretNote,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        
        // Only owner can delete
        assert!(sender == note.owner, ENotOwner);
        
        let note_id = object::uid_to_inner(&note.id);
        
        // Emit deletion event
        event::emit(NoteDeleted {
            note_id,
            deleted_by: sender,
        });
        
        // Destroy the note
        let SecretNote { 
            id, 
            owner: _, 
            encrypted_content: _, 
            created_at: _, 
            expires_at: _, 
            is_viewed: _ 
        } = note;
        
        object::delete(id);
    }

    // ===== View Functions =====
    
    /// Get encrypted content from a note
    public fun get_encrypted_content(note: &SecretNote): vector<u8> {
        note.encrypted_content
    }

    /// Check if note has been viewed
    public fun is_note_viewed(note: &SecretNote): bool {
        note.is_viewed
    }

    /// Get note expiration timestamp
    public fun get_expires_at(note: &SecretNote): u64 {
        note.expires_at
    }

    /// Get note creation timestamp
    public fun get_created_at(note: &SecretNote): u64 {
        note.created_at
    }

    /// Get note owner
    public fun get_owner(note: &SecretNote): address {
        note.owner
    }

    /// Check if note is valid (not viewed and not expired)
    public fun is_note_valid(note: &SecretNote, current_time: u64): bool {
        !note.is_viewed && current_time < note.expires_at
    }

    // ===== Test-Only Functions =====
    
    #[test_only]
    public fun test_create_note(
        encrypted_content: vector<u8>,
        expires_at: u64,
        ctx: &mut TxContext
    ): SecretNote {
        let sender = tx_context::sender(ctx);
        let current_time = tx_context::epoch_timestamp_ms(ctx);
        let note_id = object::new(ctx);
        
        SecretNote {
            id: note_id,
            owner: sender,
            encrypted_content,
            created_at: current_time,
            expires_at,
            is_viewed: false,
        }
    }
}
