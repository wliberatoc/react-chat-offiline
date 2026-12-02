import type { Message, MessageAuthor } from './message';

export type AuthorToggleProps = {
  selectedAuthor: MessageAuthor;
  onToggle: () => void;
  disabled?: boolean;
};

export type MessageListProps = {
  messages: Message[];
};

export type MessageBubbleProps = {
  message: Message;
};

export type ConversationListProps = {
  onChoose?: () => void;
};
