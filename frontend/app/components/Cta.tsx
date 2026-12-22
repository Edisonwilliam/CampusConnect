"use client";

import { useAuth } from "./AuthProvider";
import { ButtonLink } from "./Button";
import { ArrowRightIcon } from "./Icons";

const CTA = () => {
  const { isAuthenticated, loading } = useAuth();

  return (
    <section className="border-t border-white/10 bg-[#1b4332] py-16 text-[#fffdf9] sm:py-20">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="max-w-xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[#d8f3dc]">
            Get Started
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Have an item to sell or a room opening up?
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#d8f3dc]/85">
            Create an account to post marketplace items, accommodation rooms,
            student services, or study groups.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {!loading && (
            <ButtonLink
              href={isAuthenticated ? "/Marketplace" : "/register"}
              variant="accent"
              size="lg"
            >
              <span>
                {isAuthenticated ? "Open Marketplace" : "Create Student Account"}
              </span>
              <ArrowRightIcon size={16} />
            </ButtonLink>
          )}
          <ButtonLink
            href="/groups"
            variant="outline"
            size="lg"
            className="!border-white/40 !text-[#fffdf9] hover:!bg-white/10"
          >
            Browse Study Groups
          </ButtonLink>
        </div>
      </div>
    </section>
  );
};

export default CTA;
