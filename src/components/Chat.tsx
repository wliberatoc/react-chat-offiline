import { useLayoutEffect, useRef } from 'react';

import { selectActiveConversation, useChatStore } from '../stores/chat';
import { ChatSidebar } from './ChatSidebar';
import { MessageComposer } from './MessageComposer';
import { MessageList } from './MessageList';

export function Chat() {
  const activeConversation = useChatStore(selectActiveConversation);
  const hasConversations = useChatStore((state) => state.conversations.length > 0);
  const mainRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const footer = footerRef.current;
    const main = mainRef.current;
    if (!footer || !main) return;

    const reserveComposerSpace = () => {
      main.style.paddingBottom = `${footer.getBoundingClientRect().height + 24}px`;
    };
    reserveComposerSpace();
    const observer = new ResizeObserver(reserveComposerSpace);
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-dvh bg-[#d9c2aa] text-stone-900 md:pl-72">
      <ChatSidebar />
      <main ref={mainRef} className="mx-auto w-full max-w-2xl px-4 pt-20 pb-64 sm:px-6 md:pt-8">
        {!activeConversation ? (
          <p role="status" className="py-12 text-center text-stone-700">
            {hasConversations
              ? 'Selecione uma conversa na barra lateral ou crie uma nova para começar.'
              : 'Crie sua primeira conversa pelo botão “Nova conversa” para começar.'}
          </p>
        ) : activeConversation.messages.length === 0 ? (
          <p role="status" className="py-12 text-center text-stone-700">
            Envie a primeira mensagem desta conversa.
          </p>
        ) : (
          <MessageList messages={activeConversation.messages} />
        )}
      </main>

      <footer ref={footerRef} className="fixed inset-x-0 bottom-0 bg-[#d9c2aa] px-4 pt-3 pb-4 sm:px-6 sm:pb-6 md:left-72">
        <div className="mx-auto w-full max-w-2xl">
          <MessageComposer />
        </div>
      </footer>
    </div>
  );
}
