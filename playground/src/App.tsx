import './App.css'
import { useConfirmAction, ConfirmButton } from '../../src';

function App() {
  const { state, error, reset, trigger } = useConfirmAction({
    action: async () => {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      console.log("Deleted!");
      throw new Error("Boom");
    },
    timeout: 3000,
  });

  return (
    <div>
      <button onClick={trigger} disabled={state === "pending"}>
        {state === "idle" && "Delete project"}
        {state === "confirming" && "Click again to delete"}
        {state === "pending" && "Deleting..."}
        {state === "error" && "Try again"}
      </button>
      <button onClick={reset} disabled={state === "pending"}>
        Reset
      </button>

      <p>State: {state}</p>

      {error instanceof Error && (
        <p>{error.message}</p>
      )}

      <h2>ConfirmButton example</h2>

      <ConfirmButton
        action={async () => {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          console.log("Integration disconnected!");
        }}
        confirmText="Click again to disconnect"
        pendingText="Disconnecting..."
        timeout={3000}
      >
        Disconnect integration
      </ConfirmButton>
    </div>
  )
}

export default App
