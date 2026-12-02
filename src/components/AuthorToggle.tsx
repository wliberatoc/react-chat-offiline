import type { AuthorToggleProps } from '../types/components';

export function AuthorToggle({
  selectedAuthor,
  onToggle,
  disabled = false,
}: AuthorToggleProps) {
  const isBot = selectedAuthor === 'bot';
  const authorLabel = isBot ? 'Robô' : 'Usuário';

  return (
    <button
      type="button"
      aria-label={`Autor selecionado: ${authorLabel}. Clique para alternar.`}
      aria-pressed={isBot}
      title={`Enviar como ${authorLabel}`}
      disabled={disabled}
      className={`flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 disabled:cursor-not-allowed ${
        isBot
          ? 'bg-purple-100 text-purple-900 hover:bg-purple-200'
          : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
      }`}
      onClick={onToggle}
    >
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isBot ? (
          <>
            <path d="M12 3v3M3 12H1m22 0h-2" />
            <rect x="3" y="6" width="18" height="15" rx="3" />
            <path d="M8 11v2m8-2v2m-8 4h8" />
          </>
        ) : (
          <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" />
          </>
        )}
      </svg>
    </button>
  );
}
