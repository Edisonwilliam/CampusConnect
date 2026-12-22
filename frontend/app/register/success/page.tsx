"use client";

import Link from "next/link";
import { ButtonLink } from "../../components/Button";
import { CheckIcon } from "../../components/Icons";

const RegisterSuccess = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f3ec] px-4">
      <div className="w-full max-w-md rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg border-2 border-[var(--ink-navy)] bg-[var(--ink-chalkboard)] text-[var(--bg-surface)] shadow-[2px_2px_0_0_var(--ink-navy)]">
          <CheckIcon size={24} />
        </div>

        <h1 className="font-display mt-6 text-3xl font-semibold text-[#181815]">
          Check your inbox
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#57544d]">
          If your email address is eligible, we&apos;ve sent a verification link
          to activate your CampusConnect account. Please verify your email
          before logging in.
        </p>

        <ButtonLink href="/login" variant="primary" size="lg" fullWidth className="mt-8">
          Continue to Login
        </ButtonLink>

        <Link
          href="/"
          className="mt-4 block text-sm font-medium text-[#57544d] hover:text-[#181815]"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
};

export default RegisterSuccess;
