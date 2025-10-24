import { Transaction } from '@mysten/sui/transactions';
import { SuiObjectData } from '@mysten/sui/client';
import { suiClient, PACKAGE_ID, MODULE_NAME } from './sui-client';
import { encryptContent, decryptContent } from './crypto';

export interface SecretNote {
  id: string;
  owner: string;
  encrypted_content: number[];
  created_at: string;
  expires_at: string;
  is_viewed: boolean;
}

export interface CreateNoteResult {
  noteId: string;
  encryptionKey: string;
  iv: string;
  transactionDigest: string;
}

/**
 * Create a new secret note on Sui blockchain
 */
export const createSecretNote = async (
  content: string,
  expiresAt: string,
  signAndExecuteTransactionBlock: any
): Promise<CreateNoteResult> => {
  try {
    // Encrypt content
    const { encrypted, key, iv } = await encryptContent(content);
    
    // Convert expiration to timestamp (milliseconds)
    const expiresAtMs = new Date(expiresAt).getTime();
    
    // Create transaction
    const tx = new Transaction();
    
    // Call create_secret_note function
    tx.moveCall({
      target: `${PACKAGE_ID}::${MODULE_NAME}::create_secret_note`,
      arguments: [
        tx.pure.vector('u8', Array.from(encrypted)), // encrypted_content as vector<u8>
        tx.pure.u64(expiresAtMs),    // expires_at as u64
      ],
    });
    
    // Execute transaction
    const result = await signAndExecuteTransactionBlock({
      transaction: tx,
    });
    
    console.log('Transaction result:', result);
    
    // Wait a moment for transaction to be indexed
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Query the transaction to get created objects
    const txResponse = await suiClient.getTransactionBlock({
      digest: result.digest,
      options: {
        showEffects: true,
        showObjectChanges: true,
      },
    });
    
    console.log('Transaction details:', txResponse);
    
    // Get created object ID from objectChanges
    const createdObjects = txResponse.objectChanges?.filter(
      (change) => change.type === 'created'
    ) as Array<{
      type: 'created';
      objectId: string;
      objectType: string;
      sender: string;
      owner: any;
      version: string;
      digest: string;
    }>;
    
    if (!createdObjects || createdObjects.length === 0) {
      console.error('No objects created. Full response:', txResponse);
      throw new Error('Failed to create note: No object created');
    }
    
    // Find the SecretNote object (not UpgradeCap or other objects)
    const secretNoteObject = createdObjects.find(
      (obj) => obj.objectType?.includes('secret_note::SecretNote')
    ) || createdObjects[0];
    
    return {
      noteId: secretNoteObject.objectId,
      encryptionKey: key,
      iv: iv,
      transactionDigest: result.digest,
    };
  } catch (error) {
    console.error('Error creating secret note:', error);
    throw new Error('Failed to create secret note');
  }
};

/**
 * Check if a note exists and is valid (not viewed, not expired)
 */
export const checkNoteExists = async (noteId: string): Promise<boolean> => {
  try {
    const object = await suiClient.getObject({
      id: noteId,
      options: { 
        showContent: true,
        showOwner: true,
      },
    });
    
    if (!object.data) {
      return false;
    }
    
    // Parse object content
    const content = object.data.content;
    if (content?.dataType !== 'moveObject') {
      return false;
    }
    
    const fields = (content as any).fields;
    
    // Check if viewed
    const isViewed = fields.is_viewed;
    if (isViewed) {
      return false;
    }
    
    // Check if expired
    const expiresAt = parseInt(fields.expires_at);
    const now = Date.now();
    if (now >= expiresAt) {
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error checking note existence:', error);
    return false;
  }
};

/**
 * Get note details from blockchain
 */
export const getNoteDetails = async (noteId: string): Promise<SecretNote | null> => {
  try {
    const object = await suiClient.getObject({
      id: noteId,
      options: { 
        showContent: true,
        showOwner: true,
      },
    });
    
    if (!object.data) {
      return null;
    }
    
    const content = object.data.content;
    if (content?.dataType !== 'moveObject') {
      return null;
    }
    
    const fields = (content as any).fields;
    
    return {
      id: noteId,
      owner: fields.owner,
      encrypted_content: fields.encrypted_content,
      created_at: fields.created_at,
      expires_at: fields.expires_at,
      is_viewed: fields.is_viewed,
    };
  } catch (error) {
    console.error('Error getting note details:', error);
    return null;
  }
};

/**
 * Reveal a note (mark as viewed) and return decrypted content
 */
export const revealNote = async (
  noteId: string,
  encryptionKey: string,
  iv: string,
  signAndExecuteTransactionBlock: any
): Promise<{ content: string } | null> => {
  try {
    // First, get the encrypted content before marking as viewed
    const noteDetails = await getNoteDetails(noteId);
    if (!noteDetails) {
      throw new Error('Note not found');
    }
    
    if (noteDetails.is_viewed) {
      throw new Error('Note has already been viewed');
    }
    
    const now = Date.now();
    const expiresAt = parseInt(noteDetails.expires_at);
    if (now >= expiresAt) {
      throw new Error('Note has expired');
    }
    
    // Get encrypted content
    const encryptedContent = new Uint8Array(noteDetails.encrypted_content);
    
    // Create transaction to mark note as viewed
    const tx = new Transaction();
    
    tx.moveCall({
      target: `${PACKAGE_ID}::${MODULE_NAME}::reveal_note`,
      arguments: [
        tx.object(noteId), // note reference
      ],
    });
    
    // Execute transaction
    await signAndExecuteTransactionBlock({
      transaction: tx,
      options: {
        showEffects: true,
      },
    });
    
    // Decrypt content
    const decryptedContent = await decryptContent(encryptedContent, encryptionKey, iv);
    
    return { content: decryptedContent };
  } catch (error) {
    console.error('Error revealing note:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to reveal note');
  }
};

/**
 * Delete a note (only owner can delete)
 */
export const deleteNote = async (
  noteId: string,
  signAndExecuteTransactionBlock: any
): Promise<boolean> => {
  try {
    const tx = new Transaction();
    
    tx.moveCall({
      target: `${PACKAGE_ID}::${MODULE_NAME}::delete_note`,
      arguments: [
        tx.object(noteId),
      ],
    });
    
    await signAndExecuteTransactionBlock({
      transaction: tx,
      options: {
        showEffects: true,
      },
    });
    
    return true;
  } catch (error) {
    console.error('Error deleting note:', error);
    return false;
  }
};
