import { selectActiveConversation, useChatStore } from '../stores/chat';
import { MessageComposer } from './MessageComposer';
import { MessageList } from './MessageList';

export function Chat() {
  const activeConversation = useChatStore(selectActiveConversation);

  return (
    <div className="min-h-dvh bg-[#d9c2aa] text-stone-900">
      <main className="mx-auto w-full max-w-2xl px-4 pt-6 pb-64 sm:px-6 sm:pt-8">
        {!activeConversation ? (
          <p role="status" className="py-12 text-center text-stone-700">
            Crie sua primeira conversa pelo botão “Nova conversa” para começar.
          </p>
        ) : activeConversation.messages.length === 0 ? (
          <p role="status" className="py-12 text-center text-stone-700">
            Envie a primeira mensagem desta conversa.
          </p>
        ) : (
          <MessageList messages={activeConversation.messages} />
        )}
      </main>

      <footer className="fixed inset-x-0 bottom-0 px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="mx-auto w-full max-w-2xl">
          <MessageComposer />
        </div>
      </footer>
    </div>
  );
}
