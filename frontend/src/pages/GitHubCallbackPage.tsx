import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  completeGitHubLogin,
  type AuthUser,
} from "../services/auth.service";

const GITHUB_STATE_KEY = "folio:github-oauth-state";

export default function GitHubCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const githubError = searchParams.get("error");
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const expectedState = sessionStorage.getItem(GITHUB_STATE_KEY);
  const initialError = githubError
    ? "GitHub sign-in was cancelled or denied."
    : !code || !state || !expectedState || state !== expectedState
      ? "GitHub sign-in could not be verified. Please try again."
      : "";
  const [error, setError] = useState(initialError);
  const [isLoading, setIsLoading] = useState(!initialError);
  const exchangeRef = useRef<Promise<AuthUser> | null>(null);

  useEffect(() => {
    let active = true;
    const finishLogin = (exchange: Promise<AuthUser>) => {
      exchange
        .then(() => {
          if (active) navigate("/home", { replace: true });
        })
        .catch((requestError: unknown) => {
          if (!active) return;
          setError(
            requestError instanceof TypeError
              ? "The backend API could not be reached. Start the backend and check its database configuration."
              : requestError instanceof Error
                ? requestError.message
              : "Unable to complete GitHub sign-in.",
          );
          setIsLoading(false);
        });
    };

    if (exchangeRef.current) {
      finishLogin(exchangeRef.current);
      return () => {
        active = false;
      };
    }

    if (initialError || !code) {
      sessionStorage.removeItem(GITHUB_STATE_KEY);
      return;
    }

    sessionStorage.removeItem(GITHUB_STATE_KEY);
    const exchange = completeGitHubLogin(code);
    exchangeRef.current = exchange;
    finishLogin(exchange);

    return () => {
      active = false;
    };
  }, [code, initialError, navigate]);

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f6fb] px-6 text-center text-[#201d32]">
      <div>
        <h1 className="text-2xl font-bold">GitHub sign-in</h1>
        {isLoading ? (
          <p className="mt-3 text-sm text-gray-600" role="status">
            Connecting your account...
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm text-red-600" role="alert">
              {error}
            </p>
            <Link
              to="/login"
              className="mt-5 inline-block rounded-lg bg-[#6753db] px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Back to login
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
