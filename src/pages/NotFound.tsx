import { Link } from "react-router-dom";
import { Button, Card } from "../components/ui";
export default function NotFound() {
  return (
    <Card className="mx-auto max-w-xl p-10 text-center">
      <p className="text-7xl font-black text-indigo-100 dark:text-indigo-950">
        404
      </p>
      <h1 className="mt-3 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-slate-500">
        The page you're looking for doesn't exist or has moved.
      </p>
      <Link className="mt-6 inline-block" to="/">
        <Button>Back to dashboard</Button>
      </Link>
    </Card>
  );
}
