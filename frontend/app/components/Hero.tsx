"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { ButtonLink } from "./Button";
import { ArrowRightIcon } from "./Icons";

const Hero = () => {
  const { isAuthenticated, loading } = useAuth();

  return (
    <section className="border-b border-[#ddd6c7] bg-[#f6f3ec]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 border-b border-[#1b4332] pb-1.5 font-mono text-xs font-medium uppercase tracking-widest text-[#1b4332]">
              <span>Student Noticeboard &amp; Exchange</span>
            </div>

            <h1 className="font-display mt-6 text-4xl font-semibold leading-[1.06] tracking-tight text-[#181815] sm:text-5xl lg:text-[3.5rem]">
              Trade textbooks, compare hostels, and find study partners on your
              own campus.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-[#57544d] sm:text-lg">
              Skip crowded WhatsApp broadcast chains. Browse peer-listed
              electronics, rooms near campus gates, local student services, and
              weekly course study groups in one structured directory.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/Marketplace" variant="primary" size="lg">
                <span>Browse Marketplace</span>
                <ArrowRightIcon size={16} />
              </ButtonLink>

              {!loading && (
                <ButtonLink
                  href={isAuthenticated ? "/orders" : "/register"}
                  variant="secondary"
                  size="lg"
                >
                  {isAuthenticated ? "View Your Orders" : "List an Item"}
                </ButtonLink>
              )}
            </div>

            <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-[#ddd6c7] pt-6">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#7a756b]">
                  Checkout
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#181815]">
                  Server-verified NGN
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#7a756b]">
                  Sections
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#181815]">
                  4 Campus Hubs
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#7a756b]">
                  Accounts
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#181815]">
                  Verified Students
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-3">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#ede8dc]">
                <Image
                  src="/hero.jpg"
                  alt="University students walking on campus"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#ede8dc] px-1 pt-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#7a756b]">
                    Quick Jump
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#181815]">
                    Accommodation near Ekewan &amp; Ugbowo
                  </p>
                </div>
                <Link
                  href="/accommodation"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#ddd6c7] text-[#181815] transition-colors hover:border-[#1b4332] hover:bg-[#1b4332] hover:text-white"
                  aria-label="Explore accommodation"
                >
                  <ArrowRightIcon size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
