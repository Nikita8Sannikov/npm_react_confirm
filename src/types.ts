export type ConfirmActionState =
  | "idle"
  | "confirming"
  | "pending"
  | "error";

export type ConfirmActionOptions = {
  action: () => void | Promise<void>;
  timeout?: number;
};