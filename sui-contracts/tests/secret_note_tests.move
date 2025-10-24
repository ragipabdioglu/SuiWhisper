#[test_only]
module secret_notes::secret_note_tests {
    use secret_notes::secret_note::{Self, SecretNote};
    use sui::test_scenario::{Self as ts, Scenario};
    use sui::test_utils;

    const OWNER: address = @0xA;
    const VIEWER: address = @0xB;

    // Helper function to create test content
    fun create_test_content(): vector<u8> {
        b"This is a secret message!"
    }

    // Helper function to get future timestamp (1 hour from now)
    fun get_future_timestamp(scenario: &Scenario): u64 {
        ts::ctx(scenario).epoch_timestamp_ms() + 3600000 // +1 hour
    }

    #[test]
    fun test_create_note_success() {
        let mut scenario = ts::begin(OWNER);
        let content = create_test_content();
        let expires_at = get_future_timestamp(&scenario);

        // Create note
        ts::next_tx(&mut scenario, OWNER);
        {
            let ctx = ts::ctx(&mut scenario);
            secret_note::create_secret_note(content, expires_at, ctx);
        };

        // Verify note was created and transferred to owner
        ts::next_tx(&mut scenario, OWNER);
        {
            assert!(ts::has_most_recent_for_sender<SecretNote>(&scenario), 0);
            let note = ts::take_from_sender<SecretNote>(&scenario);
            
            assert!(secret_note::get_encrypted_content(&note) == content, 1);
            assert!(!secret_note::is_note_viewed(&note), 2);
            assert!(secret_note::get_owner(&note) == OWNER, 3);
            
            ts::return_to_sender(&scenario, note);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_reveal_note_success() {
        let mut scenario = ts::begin(OWNER);
        let content = create_test_content();
        let expires_at = get_future_timestamp(&scenario);

        // Create note
        ts::next_tx(&mut scenario, OWNER);
        {
            let ctx = ts::ctx(&mut scenario);
            secret_note::create_secret_note(content, expires_at, ctx);
        };

        // Reveal note
        ts::next_tx(&mut scenario, OWNER);
        {
            let mut note = ts::take_from_sender<SecretNote>(&scenario);
            let ctx = ts::ctx(&mut scenario);
            
            assert!(!secret_note::is_note_viewed(&note), 0);
            secret_note::reveal_note(&mut note, ctx);
            assert!(secret_note::is_note_viewed(&note), 1);
            
            ts::return_to_sender(&scenario, note);
        };

        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = secret_note::EAlreadyViewed)]
    fun test_reveal_note_twice_fails() {
        let mut scenario = ts::begin(OWNER);
        let content = create_test_content();
        let expires_at = get_future_timestamp(&scenario);

        // Create note
        ts::next_tx(&mut scenario, OWNER);
        {
            let ctx = ts::ctx(&mut scenario);
            secret_note::create_secret_note(content, expires_at, ctx);
        };

        // Reveal note first time
        ts::next_tx(&mut scenario, OWNER);
        {
            let mut note = ts::take_from_sender<SecretNote>(&scenario);
            let ctx = ts::ctx(&mut scenario);
            secret_note::reveal_note(&mut note, ctx);
            ts::return_to_sender(&scenario, note);
        };

        // Try to reveal again - should fail
        ts::next_tx(&mut scenario, OWNER);
        {
            let mut note = ts::take_from_sender<SecretNote>(&scenario);
            let ctx = ts::ctx(&mut scenario);
            secret_note::reveal_note(&mut note, ctx); // Should abort here
            ts::return_to_sender(&scenario, note);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_delete_note_by_owner() {
        let mut scenario = ts::begin(OWNER);
        let content = create_test_content();
        let expires_at = get_future_timestamp(&scenario);

        // Create note
        ts::next_tx(&mut scenario, OWNER);
        {
            let ctx = ts::ctx(&mut scenario);
            secret_note::create_secret_note(content, expires_at, ctx);
        };

        // Delete note
        ts::next_tx(&mut scenario, OWNER);
        {
            let note = ts::take_from_sender<SecretNote>(&scenario);
            let ctx = ts::ctx(&mut scenario);
            secret_note::delete_note(note, ctx);
        };

        // Verify note is deleted
        ts::next_tx(&mut scenario, OWNER);
        {
            assert!(!ts::has_most_recent_for_sender<SecretNote>(&scenario), 0);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_note_validity() {
        let mut scenario = ts::begin(OWNER);
        let content = create_test_content();
        let expires_at = get_future_timestamp(&scenario);

        // Create note
        ts::next_tx(&mut scenario, OWNER);
        {
            let ctx = ts::ctx(&mut scenario);
            secret_note::create_secret_note(content, expires_at, ctx);
        };

        // Check validity
        ts::next_tx(&mut scenario, OWNER);
        {
            let note = ts::take_from_sender<SecretNote>(&scenario);
            let current_time = ts::ctx(&scenario).epoch_timestamp_ms();
            
            // Should be valid (not viewed, not expired)
            assert!(secret_note::is_note_valid(&note, current_time), 0);
            
            ts::return_to_sender(&scenario, note);
        };

        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = secret_note::EInvalidExpiration)]
    fun test_create_note_with_past_expiration_fails() {
        let mut scenario = ts::begin(OWNER);
        let content = create_test_content();
        let current_time = ts::ctx(&scenario).epoch_timestamp_ms();
        let past_time = current_time - 1000; // Past timestamp

        // Try to create note with past expiration - should fail
        ts::next_tx(&mut scenario, OWNER);
        {
            let ctx = ts::ctx(&mut scenario);
            secret_note::create_secret_note(content, past_time, ctx);
        };

        ts::end(scenario);
    }
}
