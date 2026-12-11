import { TRUST_PILLARS } from "./trustPillars";

function TrustPillarItem({ icon: Icon, title, desc }) {
  return (
    <div className="flex items-center gap-3 ">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-bold text-foreground sm:text-sm">
          {title}
        </p>
        <p className="truncate text-[11px] text-default-500">{desc}</p>
      </div>
    </div>
  );
}

export function TrustStrip() {
  return (
    <section
      aria-label="Marketplace guarantees"
      className="m-5 grid grid-cols-2 gap-3 rounded-xl border border-divider bg-content1 p-3.5 sm:px-5 lg:flex lg:flex-wrap lg:justify-center lg:gap-x-8 lg:gap-y-3"
    >
      {TRUST_PILLARS.map((pillar) => (
        <TrustPillarItem key={pillar.title} {...pillar} />
      ))}
    </section>
  );
}
