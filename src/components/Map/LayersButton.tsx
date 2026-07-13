import { useRef } from "react";

const LONG_PRESS_MS = 500;

type LayersButtonProps = {
  isOpen: boolean;
  onClick: () => void;
  onLongPress?: () => void;
  ariaLabel: string;
};

export default function LayersButton({ isOpen, onClick, onLongPress, ariaLabel }: LayersButtonProps) {
  const longPressTimerRef = useRef<number | undefined>(undefined);
  const didLongPressRef = useRef(false);

  const clearLongPress = () => {
    if (longPressTimerRef.current !== undefined) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = undefined;
    }
  };

  const handlePointerDown = () => {
    didLongPressRef.current = false;

    if (!onLongPress) {
      return;
    }

    clearLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      didLongPressRef.current = true;
      onLongPress();
    }, LONG_PRESS_MS);
  };

  const handlePointerEnd = () => {
    clearLongPress();
  };

  const handleClick = () => {
    if (didLongPressRef.current) {
      didLongPressRef.current = false;
      return;
    }

    onClick();
  };

  return (
    <button
      className={`fab${isOpen ? " fab-active" : ""}`}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={isOpen}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onClick={handleClick}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
