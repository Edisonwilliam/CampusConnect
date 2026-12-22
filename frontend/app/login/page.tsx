"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, User } from "../components/AuthProvider";
import { Button, buttonClasses } from "../components/Button";
import { API_URL, ApiError, fetchApi } from "../lib/api";

const Login = () => {
  const router = useRouter();
  const { setSessionUser } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNeedsVerification(false);
    setResendMessage(null);

    try {
      const data = await fetchApi<{ user: User }>("/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      setSessionUser(data.user);
      router.push("/");
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setNeedsVerification(true);
      }
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!formData.email) return;
    setResendMessage(null);
    try {
      const res = await fetchApi<{ message: string }>(
        "/auth/resend-verification",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: formData.email }),
        }
      );
      setResendMessage(res.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not resend verification email"
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-12">
      <div className="mx-auto max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="font-display text-2xl font-bold text-[#181815]">
            CampusConnect
          </Link>

          <h1 className="font-display mt-6 text-3xl font-semibold text-[#181815]">
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-[#57544d]">
            Log in to manage your listings, orders, and study groups.
          </p>
        </div>

        <div className="rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-6 md:p-8">
          <a
            href={`${API_URL}/auth/google`}
            className={buttonClasses({ variant: "secondary", size: "lg", fullWidth: true })}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M21.805 12.23c0-.79-.065-1.56-.205-2.3H12v4.35h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.045-4.4 3.045-7.69Z"
                fill="#4285F4"
              />
              <path
                d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.92.62-2.1.99-3.46.99-2.66 0-4.91-1.8-5.72-4.22H2.87v2.64A10.2 10.2 0 0 0 12 22Z"
                fill="#34A853"
              />
              <path
                d="M6.28 13.74A6.1 6.1 0 0 1 5.96 12c0-.6.11-1.19.32-1.74V7.62H2.87A10.01 10.01 0 0 0 1.8 12c0 1.61.39 3.13 1.07 4.38l3.41-2.64Z"
                fill="#FBBC05"
              />
              <path
                d="M12 6.04c1.5 0 2.85.52 3.91 1.54l2.93-2.93C17.07 3.02 14.76 2 12 2a10.2 10.2 0 0 0-9.13 5.62l3.41 2.64C7.09 7.84 9.34 6.04 12 6.04Z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </a>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-sm text-gray-400">OR</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
            >
              <p>{error}</p>
              {needsVerification && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResendVerification}
                  className="mt-2 !px-0 underline"
                >
                  Resend verification email
                </Button>
              )}
            </div>
          )}

          {resendMessage && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-green-200 bg-green-50 p-3.5 text-sm text-green-800"
            >
              {resendMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700">
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-gray-600 hover:text-black hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              loadingLabel="Signing in..."
            >
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Do not have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-black hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Login;
