"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, buttonClasses } from "../components/Button";
import { API_URL, fetchApi } from "../lib/api";

type CaptchaChallenge = {
  mode: "turnstile" | "recaptcha" | "challenge";
  siteKey?: string;
  challenge?: {
    nonce: string;
    expiresAt: number;
    question: string;
    token: string;
  };
};

const Register = () => {
  const router = useRouter();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    school: "",
    department: "",
    level: "",
  });

  const [captchaData, setCaptchaData] = useState<CaptchaChallenge | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChallenge = useCallback(async () => {
    try {
      const data = await fetchApi<CaptchaChallenge>("/auth/captcha-challenge", {
        cache: "no-store",
      });
      setCaptchaData(data);
      setCaptchaAnswer("");
    } catch {
      setError("Could not load verification challenge. Please refresh.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchApi<CaptchaChallenge>("/auth/captcha-challenge", { cache: "no-store" })
      .then((data) => {
        if (active) {
          setCaptchaData(data);
          setCaptchaAnswer("");
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not load verification challenge. Please refresh.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!captchaData?.challenge || !captchaAnswer.trim()) {
      setError("Please answer the verification challenge.");
      return;
    }

    setSubmitting(true);

    try {
      const captchaToken = `${captchaData.challenge.token}:${captchaAnswer.trim()}`;

      await fetchApi("/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          captchaToken,
        }),
      });

      router.push("/register/success");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed. Please try again."
      );
      loadChallenge();
    } finally {
      setSubmitting(false);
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
            Create your account
          </h1>

          <p className="mt-2 text-sm text-[#57544d]">
            Join your university marketplace and directory.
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
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  First Name
                </label>

                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Ada"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Last Name
                </label>

                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Okafor"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@university.edu"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                minLength={8}
                maxLength={128}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
              />
              <p className="mt-1.5 text-xs text-gray-500">
                Use 8+ characters with uppercase, lowercase, and a number.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                School
              </label>

              <input
                type="text"
                name="school"
                value={formData.school}
                onChange={handleChange}
                placeholder="University of Benin"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Department
              </label>

              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="Computer Engineering"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Level
              </label>

              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-black"
              >
                <option value="">Select your level</option>
                <option value="100 Level">100 Level</option>
                <option value="200 Level">200 Level</option>
                <option value="300 Level">300 Level</option>
                <option value="400 Level">400 Level</option>
                <option value="500 Level">500 Level</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="captchaAnswer"
                  className="text-sm font-medium text-gray-700"
                >
                  {captchaData?.challenge
                    ? `Human Check: ${captchaData.challenge.question}`
                    : "Loading verification..."}
                </label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadChallenge}
                  className="!h-auto !px-2 !py-1 text-xs underline"
                >
                  Refresh
                </Button>
              </div>
              <input
                id="captchaAnswer"
                type="text"
                inputMode="numeric"
                value={captchaAnswer}
                onChange={(e) => setCaptchaAnswer(e.target.value)}
                placeholder="Enter your answer"
                required
                className="mt-2.5 w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-black"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
              loadingLabel="Creating Account..."
            >
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-black hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Register;
