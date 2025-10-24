/**
 * API Layer - Now using Sui blockchain instead of Supabase
 * This file re-exports functions from sui-api.ts for backward compatibility
 */

export { 
  createSecretNote as createNote,
  checkNoteExists,
  revealNote,
  deleteNote,
  getNoteDetails,
  type SecretNote,
  type CreateNoteResult,
} from './sui-api';
