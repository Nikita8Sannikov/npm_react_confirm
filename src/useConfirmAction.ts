import { useEffect, useState } from "react";
import type { ConfirmActionOptions, ConfirmActionState } from "./types";

export function useConfirmAction({
  action,
  timeout = 3000,
}: ConfirmActionOptions) {
  const [state, setState] = useState<ConfirmActionState>("idle");
  const [error, setError] = useState<unknown>(null);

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
    if (state === "idle" || state === "error") {
      setError(null);  
      setState("confirming");
      return;
    }

    if (state === "confirming") {
        setState("pending");

        try {
            await action();

            setError(null);
            setState("idle");
        }catch (e){
            setState("error");
            setError(e);
        }
    }
  };

  const reset = () => {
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