import { useCallback, useEffect, useRef, useState } from "react";
import type { ConfirmActionOptions, ConfirmActionState } from "./types";

export function useConfirmAction({
  action,
  timeout = 3000,
}: ConfirmActionOptions) {
  const [state, setState] = useState<ConfirmActionState>("idle");
  const [error, setError] = useState<unknown>(null);

  const stateRef = useRef<ConfirmActionState>("idle");

  const updateState = useCallback((nextState: ConfirmActionState) => {
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  useEffect(() => {
    if (state !== "confirming") {
      return;
    }

    const timer = setTimeout(() => {
      if (stateRef.current === "confirming") {
        updateState("idle");
      }
    }, timeout);

    return () => {
      clearTimeout(timer);
    };
  }, [state, timeout, updateState]);

  const trigger = async () => {
    if (stateRef.current !== state) {
      return;
    }

    if (state === "idle" || state === "error") {
      setError(null);
      updateState("confirming");
      return;
    }

    if (state === "confirming") {
      updateState("pending");

      try {
        await action();

        setError(null);
        updateState("idle");
      } catch (e) {
        updateState("error");
        setError(e);
      }
    }
  };

  const reset = () => {
    if (stateRef.current === "pending") {
      return;
    }
    setError(null);
    updateState("idle");
  };

  return {
    state,
    trigger,
    error,
    reset,
  };
}