import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f6fb] px-6 text-center text-[#201d32]">
      <div>
        <p className="text-sm font-semibold text-[#6753db]">404</p>
        <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
        <p className="mt-3 text-gray-600">
          The page you are looking for does not exist.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-[#6753db] px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}