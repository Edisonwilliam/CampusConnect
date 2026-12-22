"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ButtonLink } from "../components/Button";
import { fetchApi } from "../lib/api";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const submittedTokenRef = useRef<string | null>(null);

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "Verifying your email..." : "Missing verification token."
  );

  useEffect(() => {
    if (!token) return;
    if (submittedTokenRef.current === token) return;
    submittedTokenRef.current = token;

    (async () => {
      try {
        const res = await fetchApi<{ message: string }>("/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        setStatus("success");
        setMessage(res.message);
      } catch (err) {
        setStatus("error");
        setMessage(
          err instanceof Error
            ? err.message
            : "Verification failed or link expired."
        );
      }
    })();
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f3ec] px-4">
      <div className="w-full max-w-md rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#181815]">
          {status === "loading"
            ? "Verifying email"
            : status === "success"
              ? "Email verified"
              : "Verification failed"}
        </h1>

        <p className="mt-3 text-sm text-[#57544d]">{message}</p>

        {status !== "loading" && (
          <ButtonLink href="/login" variant="primary" size="lg" fullWidth className="mt-6">
            Go to Login
          </ButtonLink>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p>Verifying...</p>
        </main>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
