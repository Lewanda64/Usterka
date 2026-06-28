type LoadingStateProps = {
  message?: string;
};

export function LoadingState({ message = 'Ladowanie...' }: LoadingStateProps) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
