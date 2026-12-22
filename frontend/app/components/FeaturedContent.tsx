import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "./Icons";

const FeaturedContent = () => {
  return (
    <section className="border-b border-[#ddd6c7] bg-[#f6f3ec] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#ddd6c7] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#1b4332]">
              Field Guide
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#181815] sm:text-4xl">
              Around the campus gates
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#57544d]">
            Direct listings posted by verified students—from hardware and
            furniture to off-campus rooms and repair services.
          </p>
        </div>

        {/* Asymmetric editorial grid: 7 columns lead plate + 5 columns stacked */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <Link
            href="/Marketplace"
            className="group overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9] transition-colors hover:border-[#1b4332] lg:col-span-7"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ede8dc]">
              <Image
                src="/market.jpg"
                alt="Student marketplace items and textbooks"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#c85a17]">
                  Marketplace
                </p>
                <h3 className="font-display mt-1 text-2xl font-semibold text-[#181815]">
                  Peer-to-peer gear &amp; books
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-[#57544d]">
                  Filter by Electronics, Books, Fashion, Furniture, or Gaming
                  and pay securely at checkout.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#1b4332]">
                Explore items
                <ArrowRightIcon size={16} />
              </span>
            </div>
          </Link>

          <div className="grid gap-6 lg:col-span-5">
            <Link
              href="/accommodation"
              className="group grid overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9] transition-colors hover:border-[#1b4332] sm:grid-cols-5"
            >
              <div className="relative min-h-44 bg-[#ede8dc] sm:col-span-2">
                <Image
                  src="/accommodation.jpg"
                  alt="Campus accommodation buildings"
                  fill
                  sizes="(max-width: 640px) 100vw, 200px"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col justify-between p-5 sm:col-span-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#7a756b]">
                    Housing
                  </p>
                  <h3 className="font-display mt-1 text-xl font-semibold text-[#181815]">
                    Accommodation
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#57544d]">
                    Compare annual rent and locations for hostels, rooms, and
                    self-contains.
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1b4332]">
                  View rooms
                  <ArrowRightIcon size={15} />
                </span>
              </div>
            </Link>

            <Link
              href="/services"
              className="group grid overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9] transition-colors hover:border-[#1b4332] sm:grid-cols-5"
            >
              <div className="relative min-h-44 bg-[#ede8dc] sm:col-span-2">
                <Image
                  src="/services.jpg"
                  alt="Student services and technical work"
                  fill
                  sizes="(max-width: 640px) 100vw, 200px"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col justify-between p-5 sm:col-span-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#7a756b]">
                    Services
                  </p>
                  <h3 className="font-display mt-1 text-xl font-semibold text-[#181815]">
                    Campus Services
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#57544d]">
                    Book laptop repair, design, laundry, or photography from
                    students nearby.
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1b4332]">
                  Browse providers
                  <ArrowRightIcon size={15} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedContent;
