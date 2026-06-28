type ErrorMessageProps = {
  message: string;
};

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div className="state-box state-error" role="alert">
      {message}
    </div>
  );
}
