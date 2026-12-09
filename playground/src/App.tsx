import { useState } from 'react';
import { useConfirmAction, ConfirmButton } from '../../src';
import './App.css';

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function App() {
  const [shouldFail, setShouldFail] = useState(false);
  const [message, setMessage] = useState('');
  const [integrationMessage, setIntegrationMessage] = useState('');

  const { state, error, reset, trigger } = useConfirmAction({
    action: async () => {
      setMessage('');

      await delay(1500);

      if (shouldFail) {
        throw new Error('Delete failed');
      }

      setMessage('Project deleted successfully');
    },
    timeout: 3000,
  });

  const labels = {
    idle: 'Delete project',
    confirming: 'Confirm deletion',
    pending: 'Deleting...',
    error: 'Try again',
  };

  return (
    <main className="playground">
      <header>
        <h1>react-confirm-action</h1>
        <p>Inline confirmation for React actions.</p>
        <nav className="links">
          <a href="https://github.com/Nikita8Sannikov/npm_react_confirm">
            GitHub ↗
          </a>

          <a href="https://www.npmjs.com/package/react-confirm-action">
            npm ↗
          </a>
        </nav>

        <pre>npm install react-confirm-action</pre>
      </header>

      <section className="demo-card">
        <h2>01 / useConfirmAction</h2>
        <p>Headless hook — full control over your UI.</p>

        <p>Current state: <code>{state}</code></p>

        <div className="actions">
          <button
            className="danger"
            onClick={trigger}
            disabled={state === 'pending'}
          >
            {labels[state]}
          </button>

          <button
            disabled={state === 'pending'}
            onClick={() => {
              reset();
              setMessage('');
            }}
          >
            Reset
          </button>
        </div>

        <label>
          <input
            type="checkbox"
            checked={shouldFail}
            onChange={(e) => setShouldFail(e.target.checked)}
          />
          Simulate an error
        </label>

        {error instanceof Error && (
          <p className="error" role="alert">{error.message}</p>
        )}

        <p className="success" aria-live="polite">{message}</p>

        <pre>{`const { state, trigger, reset } = useConfirmAction({
          action: deleteProject,
          timeout: 3000,
      });`}</pre>
      </section>

      <section className="demo-card">
        <h2>02 / ConfirmButton</h2>
        <p>Ready-to-use confirmation component.</p>

        <ConfirmButton
          action={async () => {
            setIntegrationMessage('');
            await delay(1500);
            setIntegrationMessage('Integration disconnected successfully');
          }}
          confirmText="Confirm disconnection"
          pendingText="Disconnecting..."
        >
          Disconnect integration
        </ConfirmButton>

        <p className="success" aria-live="polite">
          {integrationMessage}
        </p>
        <pre>{`<ConfirmButton action={disconnect}>
          Disconnect integration
          </ConfirmButton>`}</pre>
      </section>

      <footer>MIT License · React 18 / 19 · TypeScript</footer>
    </main>
  );
}

export default App;