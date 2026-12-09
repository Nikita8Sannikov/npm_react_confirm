import { useEffect, useRef, useState } from "react";
import type { ConfirmActionOptions, ConfirmActionState } from "./types";

export function useConfirmAction({
  action,
  timeout = 3000,
}: ConfirmActionOptions) {
  const [state, setState] = useState<ConfirmActionState>("idle");
  const [error, setError] = useState<unknown>(null);

  const isPendingRef = useRef(false);

  useEffect(() => {
    if (state !== "confirming") {
      return;
    }

    const timer = setTimeout(() => {
      setState("idle");
    }, timeout);

    return () => {
      clearTimeout(timer);
    };
  }, [state, timeout]);

  const trigger = async () => {
    if (isPendingRef.current) {
      return;
    }

    if (state === "idle" || state === "error") {
      setError(null);
      setState("confirming");
      return;
    }

    if (state === "confirming") {
      isPendingRef.current = true;
      setState("pending");

      try {
        await action();

        setError(null);
        setState("idle");
      } catch (e) {
        setState("error");
        setError(e);
      } finally {
        isPendingRef.current = false;
      }
    }
  };

  const reset = () => {
    if (isPendingRef.current) {
      return;
    }
    setError(null);
    setState("idle");
  };

  return {
    state,
    trigger,
    error,
    reset,
  };
}