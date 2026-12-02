import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ChatState, ChatStore, PersistedChatState } from '../types/chat';
import type { Conversation } from '../types/conversation';
import type { Message } from '../types/message';

export const useChatStore = create<ChatStore>()(persist((set) => ({
  conversations: [],
  activeConversationId: null,
  selectedAuthor: 'user',

  createConversation: () => {
    const conversation: Conversation = {
      id: crypto.randomUUID(),
      messages: [],
      draft: '',
    };

    set((state) => {
      // Sent conversations stay first; empty ones are newest first.
      const firstEmptyIndex = state.conversations.findIndex(
        (item) => item.messages.length === 0,
      );
      const insertionIndex = firstEmptyIndex === -1
        ? state.conversations.length
        : firstEmptyIndex;

      return {
        conversations: [
          ...state.conversations.slice(0, insertionIndex),
          conversation,
          ...state.conversations.slice(insertionIndex),
        ],
        activeConversationId: conversation.id,
      };
    });

    return conversation.id;
  },

  selectConversation: (id) => {
    set((state) => {
      if (id === state.activeConversationId
        || !state.conversations.some((conversation) => conversation.id === id)) {
        return state;
      }

      return { activeConversationId: id };
    });
  },

  updateDraft: (draft) => {
    set((state) => {
      const active = selectActiveConversation(state);
      if (!active || active.draft === draft) return state;

      return {
        conversations: state.conversations.map((conversation) =>
          conversation.id === active.id ? { ...conversation, draft } : conversation,
        ),
      };
    });
  },

  toggleAuthor: () => {
    set((state) => ({
      selectedAuthor: state.selectedAuthor === 'user' ? 'bot' : 'user',
    }));
  },

  sendMessage: () => {
    let sent = false;

    set((state) => {
      const active = selectActiveConversation(state);
      const content = active?.draft.trim();
      if (!active || !content) return state;

      const message: Message = {
        id: crypto.randomUUID(),
        content,
        author: state.selectedAuthor,
      };

      sent = true;
      // A single update keeps history, draft and activity order consistent.
      return {
        conversations: [
          { ...active, messages: [...active.messages, message], draft: '' },
          ...state.conversations.filter((conversation) => conversation.id !== active.id),
        ],
      };
    });

    return sent;
  },
}), {
  name: 'offline-chat',
  version: 1,
  storage: createJSONStorage(() => localStorage),
  partialize: (state): PersistedChatState => ({
    conversations: state.conversations.map(({ id, messages }) => ({ id, messages })),
  }),
  merge: (persistedState, currentState) => {
    const saved = persistedState as PersistedChatState | undefined;
    return {
      ...currentState,
      conversations: saved?.conversations.map((conversation) => ({
        id: conversation.id,
        messages: conversation.messages,
        draft: '',
      })) ?? currentState.conversations,
    };
  },
}));

export const selectActiveConversation = (state: ChatState) => state.conversations.find(
  (conversation) => conversation.id === state.activeConversationId,
) ?? null;
