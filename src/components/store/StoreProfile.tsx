"use client";

import type { Store } from "@/data/stores";
import type { OfferView } from "@/data/offers";
import StoreOffers from "./StoreOffers";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";

function formatHour(h: number) {
  const hh = h % 24;
  const suffix = hh >= 12 ? "PM" : "AM";
  return `${hh % 12 === 0 ? 12 : hh % 12}:00 ${suffix}`;
}

const ICONS = {
  clock: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 3" />
    </svg>
  ),
  phone: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  ),
  mail: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  ),
};

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 border-b border-ink/8 py-4 last:border-0">
      <span className="mt-0.5 text-primary">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/45">
          {label}
        </p>
        <div className="mt-1 font-semibold text-ink">{children}</div>
      </div>
    </div>
  );
}

// Body of the store page. The header already carries the name, the line and
// the floor, so this is just the write up and the practical detail, kept in
// a light bordered panel rather than another filled box. A store with a
// running offer shows it under the write up, beside the panel.
export default function StoreProfile({
  store,
  offers = [],
  upcomingOffers = [],
}: {
  store: Store;
  offers?: OfferView[];
  upcomingOffers?: OfferView[];
}) {
  return (
    <section className="py-[40px] md:py-[64px]">
      <div className="px-4 md:px-[60px]">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Write up */}
          <div className="lg:col-span-7">
            <Reveal>
              <div className="flex items-center gap-4">
                <span aria-hidden className="h-px w-8 bg-primary/50" />
                <h2 className="text-[10px] font-bold uppercase tracking-[0.22em] text-ink/50">
                  About {store.name}
                </h2>
              </div>
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/75 md:text-[19px] md:leading-[1.75]">
                {(store.about ?? [store.description]).map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Reveal>
            <StoreOffers storeName={store.name} offers={offers} upcoming={upcomingOffers} />
          </div>

          {/* Practical detail */}
          <div className="lg:col-span-5">
            <Reveal className="lg:sticky lg:top-28">
              <div className="rounded-2xl border border-ink/10 p-6 md:p-8">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.22em] text-ink/50">
                  Visiting
                </h3>

                <div className="mt-2">
                  <DetailRow icon={ICONS.clock} label="Store timings">
                    {formatHour(store.opensAt)} to {formatHour(store.closesAt)}
                    <span className="block text-sm font-normal text-ink/55">
                      Monday to Sunday
                    </span>
                  </DetailRow>
                  {store.phone && (
                    <DetailRow icon={ICONS.phone} label="Phone">
                      <a
                        href={`tel:${store.phone.replace(/\s/g, "")}`}
                        className="transition-colors hover:text-primary"
                      >
                        {store.phone}
                      </a>
                    </DetailRow>
                  )}
                  {store.email && (
                    <DetailRow icon={ICONS.mail} label="Email">
                      <a
                        href={`mailto:${store.email}`}
                        className="break-all transition-colors hover:text-primary"
                      >
                        {store.email}
                      </a>
                    </DetailRow>
                  )}
                </div>

                <div className="mt-7">
                  <Button href="/plan-your-visit" className="block w-full text-center">
                    Get Directions
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
