"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../components/AuthProvider";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const params = new URLSearchParams(window.location.search);
    const isNewUser = params.get("isNewUser") === "true";

    (async () => {
      const me = await refreshUser();
      if (!me) {
        router.replace("/login");
        return;
      }

      const needsProfile =
        isNewUser || !me.school || !me.department || !me.level;
      router.replace(needsProfile ? "/complete-profile" : "/");
    })();
  }, [refreshUser, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f4ef] px-4">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#1b4332] border-t-transparent" />
        <p className="text-base font-medium text-[#1b1b18]">
          Completing sign in...
        </p>
      </div>
    </main>
  );
}
