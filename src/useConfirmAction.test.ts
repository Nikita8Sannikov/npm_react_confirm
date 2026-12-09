import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useConfirmAction } from "./useConfirmAction";

describe("useConfirmAction", () => {
  it("switches from idle to confirming after first trigger", () => {
    const { result } = renderHook(() =>
      useConfirmAction({
        action: () => { },
      }),
    );

    expect(result.current.state).toBe("idle");

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("confirming");
  });

  it("runs action after second trigger", async () => {
    const action = vi.fn();

    const { result } = renderHook(() =>
      useConfirmAction({
        action,
      }),
    );

    act(() => {
      void result.current.trigger();
    });

    await act(async () => {
      await result.current.trigger();
    });

    expect(action).toHaveBeenCalledTimes(1);
    expect(result.current.state).toBe("idle");
  });

  it("sets state to pending while action is running", async () => {
    let resolveAction!: () => void;

    const action = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveAction = resolve;
        }),
    );

    const { result } = renderHook(() =>
      useConfirmAction({
        action,
      }),
    );

    act(() => {
      void result.current.trigger();
    });

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("pending");

    await act(async () => {
      resolveAction();
    });

    expect(result.current.state).toBe("idle");
  });

  it("sets state to error when action fails", async () => {
    const actionError = new Error("Delete failed");

    const action = vi.fn().mockRejectedValue(actionError);

    const { result } = renderHook(() =>
      useConfirmAction({
        action,
      }),
    );

    act(() => {
      void result.current.trigger();
    });

    await act(async () => {
      await result.current.trigger();
    });

    expect(action).toHaveBeenCalledTimes(1);
    expect(result.current.state).toBe("error");
    expect(result.current.error).toBe(actionError);
  });

  it("allows retry after error", async () => {
    const action = vi
      .fn()
      .mockRejectedValueOnce(new Error("Delete failed"))
      .mockResolvedValueOnce(undefined);

    const { result } = renderHook(() =>
      useConfirmAction({
        action,
      }),
    );

    act(() => {
      void result.current.trigger();
    });

    await act(async () => {
      await result.current.trigger();
    });

    expect(result.current.state).toBe("error");

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("confirming");
    expect(result.current.error).toBe(null);
  });

  it("returns to idle when confirmation times out", () => {
    vi.useFakeTimers();

    const { result } = renderHook(() =>
      useConfirmAction({
        action: () => { },
        timeout: 3000,
      }),
    );

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("confirming");

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(result.current.state).toBe("idle");

    vi.useRealTimers();
  });

  it("clears confirmation timeout after second trigger", async () => {
    vi.useFakeTimers();

    let resolveAction!: () => void;

    const action = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveAction = resolve;
        }),
    );

    const { result } = renderHook(() =>
      useConfirmAction({
        action,
        timeout: 3000,
      }),
    );

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("confirming");

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("pending");

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(result.current.state).toBe("pending");

    await act(async () => {
      resolveAction();
    });

    expect(result.current.state).toBe("idle");

    vi.useRealTimers();
  });

  it("resets state and error", async () => {
    const actionError = new Error("Delete failed");

    const action = vi.fn().mockRejectedValue(actionError);

    const { result } = renderHook(() =>
      useConfirmAction({
        action,
      }),
    );

    act(() => {
      void result.current.trigger();
    });

    await act(async () => {
      await result.current.trigger();
    });

    expect(result.current.state).toBe("error");
    expect(result.current.error).toBe(actionError);

    act(() => {
      result.current.reset();
    });

    expect(result.current.state).toBe("idle");
    expect(result.current.error).toBe(null);
  });

  it("does not run action again while pending", async () => {
    let resolveAction!: () => void;

    const action = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveAction = resolve;
        }),
    );

    const { result } = renderHook(() =>
      useConfirmAction({
        action,
      }),
    );

    // First click → confirming
    act(() => {
      void result.current.trigger();
    });

    // Second click → pending + starts action
    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("pending");
    expect(action).toHaveBeenCalledTimes(1);

    // Hit trigger three more times
    act(() => {
      void result.current.trigger();
      void result.current.trigger();
      void result.current.trigger();
    });

    expect(action).toHaveBeenCalledTimes(1);
    expect(result.current.state).toBe("pending");

    await act(async () => {
      resolveAction();
    });

    expect(result.current.state).toBe("idle");
  });

  it("returns to idle immediately when timeout is 0", () => {
    vi.useFakeTimers();

    const { result } = renderHook(() =>
      useConfirmAction({
        action: () => { },
        timeout: 0,
      }),
    );

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("confirming");

    act(() => {
      vi.runAllTimers();
    });

    expect(result.current.state).toBe("idle");

    vi.useRealTimers();
  });

  it("clears confirmation timeout on unmount", () => {
    vi.useFakeTimers();

    const { result, unmount } = renderHook(() =>
      useConfirmAction({
        action: () => { },
        timeout: 3000,
      }),
    );

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("confirming");

    unmount();

    expect(vi.getTimerCount()).toBe(0);

    vi.useRealTimers();
  });

  it("prevents duplicate execution before re-render", async () => {
    const action = vi.fn().mockResolvedValue(undefined);

    const { result } = renderHook(() =>
      useConfirmAction({ action }),
    );

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("confirming");

    await act(async () => {
      await Promise.all([
        result.current.trigger(),
        result.current.trigger(),
      ]);
    });

    expect(action).toHaveBeenCalledTimes(1);
  });

  it("ignores reset while action is pending", async () => {
    let resolveAction!: () => void;

    const action = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveAction = resolve;
        }),
    );

    const { result } = renderHook(() =>
      useConfirmAction({ action }),
    );

    act(() => {
      void result.current.trigger();
    });

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("pending");

    act(() => {
      result.current.reset();
    });

    expect(result.current.state).toBe("pending");

    await act(async () => {
      resolveAction();
    });

    expect(result.current.state).toBe("idle");
  });

  it("prevents duplicate execution when action throws synchronously", async () => {
    const action = vi.fn(() => {
      throw new Error("Action failed");
    });

    const { result } = renderHook(() =>
      useConfirmAction({ action }),
    );

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("confirming");

    // Два вызова подтверждения подряд
    await act(async () => {
      await Promise.all([
        result.current.trigger(),
        result.current.trigger(),
      ]);
    });

    expect(action).toHaveBeenCalledTimes(1);
    expect(result.current.state).toBe("error");
  });

  it("allows confirmation again after reset", () => {
    const { result } = renderHook(() =>
      useConfirmAction({ action: vi.fn() }),
    );

    act(() => {
      void result.current.trigger();
    });

    act(() => {
      result.current.reset();
    });

    act(() => {
      void result.current.trigger();
    });

    expect(result.current.state).toBe("confirming");
  });
});