import type { Conversation } from './conversation';
import type { MessageAuthor } from './message';

export type ChatState = {
  conversations: Conversation[];
  activeConversationId: string | null;
  selectedAuthor: MessageAuthor;
};

export type ChatActions = {
  createConversation: () => string;
  selectConversation: (id: string) => void;
  updateDraft: (draft: string) => void;
  toggleAuthor: () => void;
  sendMessage: () => boolean;
};

export type ChatStore = ChatState & ChatActions;

export type PersistedChatState = {
  conversations: Pick<Conversation, 'id' | 'messages'>[];
};
