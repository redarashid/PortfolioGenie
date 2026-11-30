import { useEffect } from "react";
import { Link } from "react-router-dom";
import { logoutAccount } from "../services/auth.service";

export default function LogoutPage() {
  useEffect(() => {
    logoutAccount();
  }, []);

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f6fb] px-6 text-center text-[#201d32]">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#6753db] text-2xl font-bold text-white">
          ✓
        </div>
        <h1 className="mt-5 text-2xl font-bold">You&apos;ve been signed out</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">
          Your portfolio is safe. Sign in again whenever you&apos;re ready.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/login"
            className="rounded-lg bg-[#6753db] px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Sign in again
          </Link>
          <Link
            to="/"
            className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-[#201d32] hover:bg-gray-50"
          >
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
