import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="max-w-container mx-auto px-6 py-24 text-center">
      <h1>404</h1>
      <p>We couldn't find the page you were looking for.</p>
      <Link to="/" className="btn btn-primary">Back to homepage</Link>
    </div>
  );
}

export default NotFound;
