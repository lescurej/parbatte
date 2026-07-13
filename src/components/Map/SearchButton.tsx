type SearchButtonProps = {
  isOpen: boolean;
  onClick: () => void;
  ariaLabel: string;
};

export default function SearchButton({ isOpen, onClick, ariaLabel }: SearchButtonProps) {
  return (
    <button
      className={`fab${isOpen ? " fab-active" : ""}`}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={isOpen}
      onClick={onClick}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.75" />
        <path
          d="M16 16l5 5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
