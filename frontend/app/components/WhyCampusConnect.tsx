const rules = [
  {
    label: "Verified email access",
    detail:
      "Every student account confirms its email address before listing items, joining study groups, or checking out.",
  },
  {
    label: "Server-checked pricing",
    detail:
      "Checkout totals are calculated from database listing records and confirmed via signed payment webhooks.",
  },
  {
    label: "Clear owner controls",
    detail:
      "Only the student who posted an item, room, service, or study group can edit or remove their listing.",
  },
];

const WhyCampusConnect = () => {
  return (
    <section className="border-b border-[#ddd6c7] bg-[#fffdf9] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[#1b4332]">
            Trust &amp; Clarity
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#181815] sm:text-4xl">
            Built for real campus transactions.
          </h2>
        </div>

        <div className="mt-10 grid gap-8 border-t border-[#ddd6c7] pt-8 md:grid-cols-3">
          {rules.map((item) => (
            <div key={item.label}>
              <h3 className="text-base font-semibold text-[#181815]">
                {item.label}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#57544d]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyCampusConnect;
