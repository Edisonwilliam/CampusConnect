const steps = [
  {
    number: "01",
    title: "Verify your student account",
    description:
      "Register with your university, department, and level, then confirm your inbox link.",
  },
  {
    number: "02",
    title: "Post or browse by campus gate",
    description:
      "Search marketplace gear, hostels, campus services, or course study groups by location.",
  },
  {
    number: "03",
    title: "Pay or connect directly",
    description:
      "Complete marketplace orders through Stripe Checkout with tracked order history.",
  },
];

const HowItWorks = () => {
  return (
    <section className="bg-[#181815] py-16 text-[#fffdf9] sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#e59866]">
              Workflow
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Three steps from search to handoff
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#b8b3a8]">
            No middlemen markup on listings—just structured student posts and
            verified checkout.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="border-l border-white/15 pl-5">
              <span className="font-mono text-sm font-semibold text-[#e59866]">
                {step.number}
              </span>
              <h3 className="font-display mt-3 text-xl font-semibold text-[#fffdf9]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#b8b3a8]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
