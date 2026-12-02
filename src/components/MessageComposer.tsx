import type { SubmitEvent } from 'react';
import { useLayoutEffect, useRef } from 'react';

import { selectActiveConversation, useChatStore } from '../stores/chat';
import { AuthorToggle } from './AuthorToggle';

export function MessageComposer() {
  const activeConversation = useChatStore(selectActiveConversation);
  const selectedAuthor = useChatStore((state) => state.selectedAuthor);
  const updateDraft = useChatStore((state) => state.updateDraft);
  const toggleAuthor = useChatStore((state) => state.toggleAuthor);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const draft = activeConversation?.draft ?? '';
  const disabled = !activeConversation;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isBot = selectedAuthor === 'bot';
  const canSend = !disabled && draft.trim().length > 0;

  useLayoutEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [draft]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (disabled) return;

    if (sendMessage()) {
      textareaRef.current?.focus();
    }
  }

  return (
    <form
      aria-label="Compositor de mensagem"
      className={`flex items-end gap-3 rounded-2xl border-2 bg-white p-3 shadow-lg transition-colors focus-within:ring-2 focus-within:ring-purple-600 focus-within:ring-offset-2 ${
        isBot ? 'border-purple-600' : 'border-stone-200'
      } ${disabled ? 'opacity-50' : ''}`}
      onSubmit={handleSubmit}
    >
      <AuthorToggle
        selectedAuthor={selectedAuthor}
        onToggle={toggleAuthor}
        disabled={disabled}
      />

      <textarea
        ref={textareaRef}
        aria-label="Mensagem"
        className="min-h-12 min-w-0 flex-1 resize-none overflow-y-auto rounded-lg bg-stone-50 px-3 py-3 text-base leading-6 text-stone-900 outline-none placeholder:text-stone-500"
        placeholder="Digite uma mensagem"
        rows={1}
        disabled={disabled}
        value={draft}
        onChange={(event) => updateDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;

          event.preventDefault();
          if (canSend && !event.repeat) {
            event.currentTarget.form?.requestSubmit();
          }
        }}
      />

      <button
        type="submit"
        aria-label="Enviar mensagem"
        className="min-h-12 shrink-0 rounded-xl bg-stone-800 px-4 text-sm font-semibold text-white transition-colors hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
        disabled={!canSend}
      >
        Enviar
      </button>
    </form>
  );
}
