import { useConfirmAction } from "./useConfirmAction";
import type { ConfirmButtonProps } from "./types";

export function ConfirmButton({
  action,
  children,
  confirmText = "Click again to confirm",
  pendingText = "Pending...",
  errorText = "Try again",
  timeout = 3000,
  disabled,
  ...buttonProps
}: ConfirmButtonProps) {
  const { state, trigger } = useConfirmAction({
    action,
    timeout,
  });

  let content = children;

  if (state === "confirming") {
    content = confirmText;
  }

  if (state === "pending") {
    content = pendingText;
  }

  if (state === "error") {
    content = errorText;
  }

  return (
    <button
      {...buttonProps}
      disabled={disabled || state === "pending"}
      onClick={() => {
        void trigger();
      }}
    >
      {content}
    </button>
  );
}