# react-confirm-action

[![npm version](https://img.shields.io/npm/v/react-confirm-action)](https://www.npmjs.com/package/react-confirm-action)
[![npm downloads](https://img.shields.io/npm/dm/react-confirm-action)](https://www.npmjs.com/package/react-confirm-action)
[![CI](https://github.com/Nikita8Sannikov/npm_react_confirm/actions/workflows/ci.yml/badge.svg)](https://github.com/Nikita8Sannikov/npm_react_confirm/actions/workflows/ci.yml)
[![License](https://img.shields.io/npm/l/react-confirm-action)](./LICENSE)

[Live Demo](https://nikita8sannikov.github.io/npm_react_confirm/) ·
[npm Package](https://www.npmjs.com/package/react-confirm-action)

Inline confirmation for React actions.

Instead of opening a modal before a destructive action, the button asks the user to click again before the action runs.

```tsx
<ConfirmButton action={deleteProject}>
  Delete project
</ConfirmButton>
```

Flow:

```text
Delete project
→ Click again to confirm
→ Pending...
→ Delete project
```

If the second click does not happen before the timeout, the button returns to its initial state.

## Live Demo

[Try react-confirm-action in your browser](https://nikita8sannikov.github.io/npm_react_confirm/)

Explore the headless hook and ready-to-use component,
including async actions, error handling, confirmation
timeouts and manual reset.

## Installation

```bash
npm install react-confirm-action
```

## ConfirmButton

The quickest way to use the package:

```tsx
import { ConfirmButton } from "react-confirm-action";

function DeleteProjectButton() {
  const deleteProject = async () => {
    await fetch("/api/project", {
      method: "DELETE",
    });
  };

  return (
    <ConfirmButton
      action={deleteProject}
      confirmText="Click again to delete"
      pendingText="Deleting..."
      errorText="Try again"
      timeout={3000}
    >
      Delete project
    </ConfirmButton>
  );
}
```

### Props

#### `action`

Function that runs after the second click.

```ts
action: () => void | Promise<void>
```

#### `timeout`

Time in milliseconds during which the second click is accepted.

Default:

```ts
3000
```

#### `confirmText`

Content shown after the first click.

Default:

```text
Click again to confirm
```

#### `pendingText`

Content shown while the action is running.

Default:

```text
Pending...
```

#### `errorText`

Content shown when the action throws or returns a rejected Promise.

Default:

```text
Try again
```

`ConfirmButton` also accepts standard HTML button props such as:

```tsx
<ConfirmButton
  action={deleteProject}
  className="danger"
  type="button"
  aria-label="Delete project"
>
  Delete
</ConfirmButton>
```

The button is automatically disabled while the action is pending.

## useConfirmAction

For full control over the UI, use the headless hook directly.

```tsx
import { useConfirmAction } from "react-confirm-action";

function DeleteProjectButton() {
  const { state, error, trigger, reset } = useConfirmAction({
    action: async () => {
      await fetch("/api/project", {
        method: "DELETE",
      });
    },
    timeout: 3000,
  });

  return (
    <>
      <button
        onClick={() => void trigger()}
        disabled={state === "pending"}
      >
        {state === "idle" && "Delete project"}
        {state === "confirming" && "Click again to delete"}
        {state === "pending" && "Deleting..."}
        {state === "error" && "Try again"}
      </button>

      {error instanceof Error && (
        <p>{error.message}</p>
      )}

      {state !== "idle" && (
        <button onClick={reset}>
          Reset
        </button>
      )}
    </>
  );
}
```

### States

`useConfirmAction` exposes four states:

```ts
type ConfirmActionState =
  | "idle"
  | "confirming"
  | "pending"
  | "error";
```

Flow:

```text
idle
  ↓ first trigger

confirming
  ↓ second trigger

pending
  ↓ success        ↓ failure

idle               error
```

If the confirmation timeout expires:

```text
confirming
→ idle
```

Calling `trigger()` while the action is already pending does not run the action again.

## Why inline confirmation?

Confirmation dialogs are useful when an action needs additional context or a strong interruption.

For smaller destructive actions, a modal can be unnecessarily disruptive.

Inline confirmation keeps the interaction in place:

```text
Delete
→ Click again to delete
```

Typical use cases include:

- deleting an item;
- disconnecting an integration;
- revoking an API key;
- resetting settings;
- removing a member;
- cancelling an operation.

## Headless by default

The core `useConfirmAction` hook does not provide styles or layout.

You control:

- button styles;
- icons;
- animations;
- labels;
- error rendering;
- surrounding UI.

The package manages:

- confirmation state;
- confirmation timeout;
- async action lifecycle;
- pending state;
- errors;
- protection from repeated execution.

## Requirements

- React 18 or 19
- React DOM 18 or 19

Compatibility is tested automatically using GitHub Actions.
## License

MIT