import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

import { useChatStore } from '../stores/chat';
import type { ConversationListProps } from '../types/components';

function ConversationList({ onChoose }: ConversationListProps) {
  const conversations = useChatStore((state) => state.conversations);
  const activeConversationId = useChatStore((state) => state.activeConversationId);
  const createConversation = useChatStore((state) => state.createConversation);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const activeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeButtonRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeConversationId]);

  return (
    <>
      <div className="shrink-0 p-4">
        <button
          type="button"
          className="min-h-12 w-full rounded-xl bg-stone-800 px-4 py-3 text-sm font-semibold text-white hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700"
          onClick={() => {
            createConversation();
            onChoose?.();
          }}
        >
          Nova conversa
        </button>
      </div>

      <nav aria-label="Conversas" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
        {conversations.length === 0 ? (
          <p className="text-sm text-stone-600">Nenhuma conversa criada.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {conversations.map((conversation) => {
              const isActive = conversation.id === activeConversationId;
              const label = conversation.messages.at(-1)?.content ?? 'Nova conversa';

              return (
                <li key={conversation.id} className="min-w-0">
                  <button
                    ref={isActive ? activeButtonRef : null}
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    title={label}
                    className={`block min-h-12 w-full truncate rounded-xl border px-3 py-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 ${
                      isActive
                        ? 'border-purple-600 bg-purple-100 font-semibold text-purple-900'
                        : 'border-transparent text-stone-800 hover:bg-stone-200'
                    }`}
                    onClick={() => {
                      selectConversation(conversation.id);
                      onChoose?.();
                    }}
                  >
                    {label}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </>
  );
}

export function ChatSidebar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 48rem)');
    const closeOnDesktop = () => {
      if (desktop.matches) dialogRef.current?.close();
    };

    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  // The modal makes the background inert; Tab wraps explicitly at its edges.
  useEffect(() => {
    if (!isMobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileOpen]);

  function closeMobile() {
    dialogRef.current?.close();
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;

    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <aside
        aria-label="Barra lateral de conversas"
        className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-stone-300 bg-stone-100 md:flex"
      >
        <h1 className="px-4 pt-6 text-lg font-semibold">Conversas</h1>
        <ConversationList />
      </aside>

      <button
        ref={triggerRef}
        type="button"
        aria-label="Abrir conversas"
        aria-expanded={isMobileOpen}
        aria-controls="mobile-conversations"
        aria-haspopup="dialog"
        className="fixed top-4 left-4 z-10 flex size-12 items-center justify-center rounded-xl bg-stone-100 text-stone-800 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 md:hidden"
        onClick={() => {
          dialogRef.current?.showModal();
          setIsMobileOpen(true);
        }}
      >
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        id="mobile-conversations"
        aria-labelledby="mobile-conversations-title"
        onKeyDown={handleDialogKeyDown}
        className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-80 max-w-[calc(100%-3rem)] border-0 bg-stone-100 p-0 text-stone-900 backdrop:bg-black/40"
        onClose={() => {
          setIsMobileOpen(false);
          if (!window.matchMedia('(min-width: 48rem)').matches) {
            triggerRef.current?.focus();
          }
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right
            || event.clientY < bounds.top || event.clientY > bounds.bottom) {
            closeMobile();
          }
        }}
      >
        <div className="flex h-full min-w-0 flex-col">
          <div className="flex shrink-0 items-center justify-between px-4 pt-4">
            <h2 id="mobile-conversations-title" className="text-lg font-semibold">Conversas</h2>
            <button
              type="button"
              aria-label="Fechar conversas"
              className="size-12 rounded-xl text-2xl hover:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700"
              onClick={closeMobile}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <ConversationList onChoose={closeMobile} />
        </div>
      </dialog>
    </>
  );
}
