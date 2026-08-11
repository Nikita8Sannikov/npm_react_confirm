import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ConfirmButtonProps = {
  action: () => void | Promise<void>;
  children: ReactNode;
  confirmText?: ReactNode;
  pendingText?: ReactNode;
  errorText?: ReactNode;
  timeout?: number;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick">;

export type ConfirmActionState =
  | "idle"
  | "confirming"
  | "pending"
  | "error";

export type ConfirmActionOptions = {
  action: () => void | Promise<void>;
  timeout?: number;
};