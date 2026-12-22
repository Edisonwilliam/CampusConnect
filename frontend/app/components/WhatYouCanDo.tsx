import Link from "next/link";
import { ArrowRightIcon } from "./Icons";

const sections = [
  {
    code: "SEC. A",
    title: "Marketplace",
    description:
      "Used laptops, engineering textbooks, dorm furniture, and gaming consoles sold directly by fellow students.",
    href: "/Marketplace",
    action: "Browse items",
  },
  {
    code: "SEC. B",
    title: "Accommodation",
    description:
      "Self-contains, shared rooms, and off-campus hostels listed with annual rent, gate proximity, and landlord contacts.",
    href: "/accommodation",
    action: "Compare rooms",
  },
  {
    code: "SEC. C",
    title: "Campus Services",
    description:
      "Hardware repair, graphic design, laundry pickup, and photography offered by student practitioners.",
    href: "/services",
    action: "Find a provider",
  },
  {
    code: "SEC. D",
    title: "Study Groups",
    description:
      "Course-specific reading circles with set meeting days, library locations, and live member rosters.",
    href: "/groups",
    action: "Join a group",
  },
];

const WhatYouCanDo = () => {
  return (
    <section className="border-b border-[#ddd6c7] bg-[#fffdf9] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[#c85a17]">
              Index
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#181815] sm:text-4xl">
              Four boards built around a semester.
            </h2>
            <p className="mt-4 text-sm leading-6 text-[#57544d]">
              Every post is tagged by category, campus location, and owner so
              you never have to DM ten people just to find a price.
            </p>
          </div>

          <div className="divide-y divide-[#ddd6c7] border-y border-[#ddd6c7] lg:col-span-8">
            {sections.map((section) => (
              <Link
                key={section.code}
                href={section.href}
                className="group flex flex-col justify-between gap-4 py-6 transition-colors hover:bg-[#f6f3ec]/70 sm:flex-row sm:items-center sm:px-4"
              >
                <div className="max-w-xl">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-medium text-[#7a756b]">
                      {section.code}
                    </span>
                    <h3 className="font-display text-xl font-semibold text-[#181815] group-hover:text-[#1b4332]">
                      {section.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-sm leading-6 text-[#57544d]">
                    {section.description}
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#1b4332]">
                  {section.action}
                  <ArrowRightIcon
                    size={15}
                    className="transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhatYouCanDo;
