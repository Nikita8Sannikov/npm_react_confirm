import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ConfirmButton } from "./ConfirmButton";

afterEach(() => {
  cleanup();
});

describe("ConfirmButton", () => {
  it("shows confirmation text after first click", () => {
    const action = vi.fn();

    render(
      <ConfirmButton action={action}>
        Delete project
      </ConfirmButton>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Delete project" }),
    );

    expect(
      screen.getByRole("button", {
        name: "Click again to confirm",
      }),
    ).toBeTruthy();

    expect(action).not.toHaveBeenCalled();
  });

  it("runs action after second click", async () => {
    const action = vi.fn().mockResolvedValue(undefined);

    render(
      <ConfirmButton action={action}>
        Delete project
      </ConfirmButton>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Delete project" }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Click again to confirm" }),
    );

    expect(action).toHaveBeenCalledTimes(1);
  });

  it("shows pending state and disables button while action is running", async () => {
    let resolveAction!: () => void;

    const action = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveAction = resolve;
        }),
    );

    render(
      <ConfirmButton action={action}>
        Delete project
      </ConfirmButton>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Delete project" }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Click again to confirm" }),
    );

    const pendingButton = screen.getByRole("button", {
      name: "Pending...",
    });

    expect(pendingButton.hasAttribute("disabled")).toBe(true);

    resolveAction();
  });

  it("shows error text when action fails", async () => {
    const action = vi.fn().mockRejectedValue(new Error("Delete failed"));

    render(
      <ConfirmButton action={action}>
        Delete project
      </ConfirmButton>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Delete project" }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Click again to confirm" }),
    );

    expect(
      await screen.findByRole("button", { name: "Try again" }),
    ).toBeTruthy();
  });

  it("uses custom state texts", async () => {
    const action = vi.fn().mockRejectedValue(new Error("Failed"));

    render(
      <ConfirmButton
        action={action}
        confirmText="Are you sure?"
        pendingText="Deleting..."
        errorText="Delete failed"
      >
        Delete
      </ConfirmButton>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Delete" }),
    );

    expect(
      screen.getByRole("button", { name: "Are you sure?" }),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Are you sure?" }),
    );

    expect(
      screen.getByRole("button", { name: "Deleting..." }),
    ).toBeTruthy();

    expect(
      await screen.findByRole("button", { name: "Delete failed" }),
    ).toBeTruthy();
  });

  it("does not submit a form by default", () => {
    const onSubmit = vi.fn((e) => {
      e.preventDefault();
    });

    const action = vi.fn();

    render(
      <form onSubmit={onSubmit}>
        <ConfirmButton action={action}>
          Delete project
        </ConfirmButton>
      </form>,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Delete project",
      }),
    );

    expect(onSubmit).not.toHaveBeenCalled();
    expect(action).not.toHaveBeenCalled();
  });
});