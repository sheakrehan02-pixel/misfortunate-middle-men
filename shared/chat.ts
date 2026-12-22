import type { ChatMessage } from './types.js';

export interface StoredMessage extends ChatMessage {
  created_at: string;
}

/** Oldest first. With equal times the question comes before the answer. */
export function orderChat(rows: StoredMessage[]): ChatMessage[] {
  return [...rows]
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at) || Number(a.role === 'assistant') - Number(b.role === 'assistant'))
    .map(({ role, content }) => ({ role, content }));
}
