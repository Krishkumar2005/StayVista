function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="state-box" role="alert">
      <p className="text-danger font-semibold">{message}</p>
      {onRetry && (
        <button className="btn btn-outline" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorState;
