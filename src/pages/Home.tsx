import {
  ArrowRight,
  CalendarCheck2,
  Coins,
  Compass,
  GraduationCap,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BookingModal from '../components/BookingModal.tsx';
import Hero3DRibbon from '../components/Hero3DRibbon.tsx';
import LoadingSpinner from '../components/LoadingSpinner.tsx';
import SkillCard from '../components/SkillCard.tsx';
import SkillSwapLogo from '../components/SkillSwapLogo.tsx';
import { useMember } from '../context/MemberContext.tsx';
import { fetchOffers } from '../services/offerService.ts';
import type { SkillOffer } from '../types/skillswap.ts';

const EXCHANGE_STEPS = [
  {
    step: '01',
    title: 'Discover & Pick a Slot',
    description:
      'Browse peer-led 30 or 60 minute workshops across coding, design, languages, academics, and creative skills.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Reserve with Time Credits',
    description:
      'Spend 1 to 5 credits from your wallet. Slots lock exclusively to one learner and prevent overlapping schedules.',
    icon: Coins,
  },
  {
    step: '03',
    title: 'Teach to Earn Back',
    description:
      'Publish your own skill offer on the Mentor Desk. Once a booked session passes its start time, mark it completed to earn credits.',
    icon: GraduationCap,
  },
];

const PLATFORM_MODULES = [
  {
    title: 'Skill Marketplace',
    description: 'Search, filter by category or difficulty, sort by credits or rating, and reserve open slots.',
    to: '/marketplace',
    icon: Compass,
    cta: 'Browse Offers',
  },
  {
    title: 'Credit Wallet',
    description: 'Inspect your starting balance, net spent, total earned, and complete atomic transaction ledger.',
    to: '/wallet',
    icon: Wallet,
    cta: 'Open Wallet',
  },
  {
    title: 'My Sessions',
    description: 'Track booked, completed, and cancelled sessions, cancel with refund rules, and rate mentors.',
    to: '/sessions',
    icon: CalendarCheck2,
    cta: 'Manage Sessions',
  },
  {
    title: 'Mentor Desk',
    description: 'Publish new skill offers with future slots and mark incoming sessions completed to earn credits.',
    to: '/mentor-desk',
    icon: GraduationCap,
    cta: 'Go to Mentor Desk',
  },
];

export default function Home() {
  const { activeMember } = useMember();
  const [featuredOffers, setFeaturedOffers] = useState<SkillOffer[]>([]);
  const [loadingOffers, setLoadingOffers] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState<SkillOffer | null>(null);

  const loadFeatured = async () => {
    try {
      setLoadingOffers(true);
      const list = await fetchOffers({ sort: 'rating_desc' });
      setFeaturedOffers(list.slice(0, 3));
    } catch {
      setFeaturedOffers([]);
    } finally {
      setLoadingOffers(false);
    }
  };

  useEffect(() => {
    void loadFeatured();
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-[#020510] text-white">
      <main className="flex-1">
        {/* 3D Hero Showcase: deep midnight-black & cobalt-blue radial atmosphere + interactive 3D iridescent glass sculpture */}
        <section className="relative overflow-hidden bg-[#020510] bg-[radial-gradient(ellipse_at_14%_44%,rgba(14,74,175,0.48),rgba(4,16,48,0.62)_40%,#020510_72%)] border-b border-[#132245]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
              {/* Left Column: Crisp geometric typography & cobalt frosted CTA */}
              <div className="lg:col-span-6 flex flex-col items-start">
                <p className="text-xs font-semibold tracking-wider uppercase text-[#38BDF8]">
                  Peer-to-Peer Time-Credit Exchange
                </p>

                <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white text-balance leading-[1.06]">
                  Teach One Hour. Learn One Hour.
                </h1>

                <p className="mt-5 text-base text-slate-300/85 leading-relaxed max-w-xl">
                  SkillSwap replaces money with time credits. Start with 10 credits to book focused 1-on-1 peer sessions, then teach skills you know to earn credits back.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/marketplace"
                    className="inline-flex items-center gap-3 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#0B2353] to-[#143D87] border border-blue-400/40 text-white text-sm font-semibold shadow-[0_0_32px_-6px_rgba(37,99,235,0.65)] hover:border-[#38BDF8]/75 hover:from-[#102E6B] hover:to-[#194CA6] transition-all"
                  >
                    <span>Explore Skills</span>
                    <ArrowRight className="w-4 h-4 text-[#38BDF8]" />
                  </Link>

                  <Link
                    to="/mentor-desk"
                    className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl border border-[#1B3164] bg-[#060F24]/70 text-sm font-semibold text-slate-200 hover:border-[#38BDF8]/50 hover:text-white transition-colors"
                  >
                    <span>Offer a Skill</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                </div>

                {activeMember && (
                  <div className="mt-6 flex items-center gap-3 text-xs text-slate-300/80">
                    <span>Active Member:</span>
                    <span className="font-semibold text-white">{activeMember.name}</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="font-mono font-semibold tabular-nums text-[#38BDF8]">
                      {activeMember.wallet.balance} credits available
                    </span>
                  </div>
                )}

                {/* Monochrome Trust & Policy Strip matching the reference bottom row */}
                <dl className="mt-10 pt-7 border-t border-[#14254D] w-full grid grid-cols-2 sm:grid-cols-4 gap-5">
                  <div>
                    <dt className="text-[11px] font-medium text-slate-400">Starting Balance</dt>
                    <dd className="mt-1 text-base font-display font-bold tabular-nums text-white">
                      10 Credits
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-slate-400">Session Range</dt>
                    <dd className="mt-1 text-base font-display font-bold tabular-nums text-white">
                      1–5 Credits
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-slate-400">Booking Cap</dt>
                    <dd className="mt-1 text-base font-display font-bold tabular-nums text-white">
                      Max 3 Active
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-slate-400">Cancel Refund</dt>
                    <dd className="mt-1 text-base font-display font-bold tabular-nums text-white">
                      100% / 50%
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right Column: Seamless Interactive 3D Iridescent Glass Ribbon Sculpture */}
              <div className="lg:col-span-6 relative flex items-center justify-center">
                <Hero3DRibbon />
              </div>
            </div>
          </div>
        </section>

        {/* How SkillSwap Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-white">
              How SkillSwap Works
            </h2>
            <p className="mt-2 text-sm text-slate-300/80 leading-relaxed">
              Switch between 5 demo student accounts from the top bar anytime. All bookings, wallet credits, and ratings share one persistent database.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {EXCHANGE_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#071128]/90 border border-[#1A2F5E] rounded-2xl p-6 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded-xl bg-[#0C2252] border border-blue-400/25 text-[#38BDF8]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-white mt-1">{item.title}</h3>
                  <p className="text-sm text-slate-300/80 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Featured Skills */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Featured Peer Skills
              </h2>
              <p className="mt-1.5 text-sm text-slate-300/80">
                Top-rated workshops with open time slots across the next 7 days.
              </p>
            </div>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38BDF8] hover:text-sky-200 transition-colors"
            >
              View all skills
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingOffers ? (
            <div className="mt-6">
              <LoadingSpinner dark label="Loading featured skills..." />
            </div>
          ) : featuredOffers.length === 0 ? (
            <div className="mt-6 bg-[#071128]/90 border border-[#1A2F5E] rounded-2xl p-8 text-center text-sm text-slate-300">
              No featured offers available right now. Open the{' '}
              <Link to="/marketplace" className="text-[#38BDF8] font-semibold hover:underline">
                Skill Marketplace
              </Link>{' '}
              to browse all offers.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredOffers.map((offer) => (
                <SkillCard
                  key={offer.id}
                  offer={offer}
                  activeMemberId={activeMember?.id ?? ''}
                  onBook={(o) => setSelectedOffer(o)}
                  variant="cobalt"
                />
              ))}
            </div>
          )}
        </section>

        {/* Credit System Rules */}
        <section className="bg-[#040B1C] border-y border-[#132245]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
                  <ShieldCheck className="w-4 h-4" />
                  Credit Economy Guarantees
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-white">
                  Consistent Ledger &amp; Fair Scheduling Rules
                </h2>
                <p className="mt-3 text-sm text-slate-300/80 leading-relaxed">
                  Every wallet balance is backed by atomic database transactions and an auditable transaction history (BOOKING, REFUND, EARNING).
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 bg-[#071128]/90 border border-[#1A2F5E] rounded-2xl">
                  <h3 className="text-sm font-semibold text-white">Booking Protection</h3>
                  <p className="mt-1.5 text-xs text-slate-300/80 leading-relaxed">
                    Blocks self-booking, insufficient credits, occupied or past slots, time-window overlaps, and more than 3 active bookings per learner.
                  </p>
                </div>
                <div className="p-5 bg-[#071128]/90 border border-[#1A2F5E] rounded-2xl">
                  <h3 className="text-sm font-semibold text-white">Fair Cancellation Policy</h3>
                  <p className="mt-1.5 text-xs text-slate-300/80 leading-relaxed">
                    Cancel 2+ hours before start for a 100% credit refund. Cancel inside 2 hours for a 50% refund rounded down, automatically freeing the slot.
                  </p>
                </div>
                <div className="p-5 bg-[#071128]/90 border border-[#1A2F5E] rounded-2xl">
                  <h3 className="text-sm font-semibold text-white">Verified Mentor Payouts</h3>
                  <p className="mt-1.5 text-xs text-slate-300/80 leading-relaxed">
                    Mentors can mark a session completed only after its start time has arrived, preventing early payouts or duplicate credit awards.
                  </p>
                </div>
                <div className="p-5 bg-[#071128]/90 border border-[#1A2F5E] rounded-2xl">
                  <h3 className="text-sm font-semibold text-white">One-Time Session Ratings</h3>
                  <p className="mt-1.5 text-xs text-slate-300/80 leading-relaxed">
                    Only completed bookings can be rated (1–5 stars), updating the skill offer&apos;s average rating automatically without duplicates.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Modules Navigation */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="font-display text-2xl font-bold text-white">
            Explore Platform Modules
          </h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PLATFORM_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.to}
                  to={mod.to}
                  className="group bg-[#071128]/90 border border-[#1A2F5E] rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#38BDF8]/65 transition-colors"
                >
                  <div>
                    <div className="p-2.5 w-fit rounded-xl bg-[#0C2252] border border-blue-400/25 text-[#38BDF8] group-hover:bg-[#133478] transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-white">{mod.title}</h3>
                    <p className="mt-1.5 text-xs text-slate-300/80 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
                    {mod.cta}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      {/* Homepage Footer with Visible Student Enrollment Number */}
      <footer className="bg-[#020510] border-t border-[#132245]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SkillSwapLogo theme="home" iconOnly />
            <div>
              <p className="text-sm font-semibold text-white">
                SkillSwap — Peer Skill Exchange &amp; Time-Credit Platform
              </p>
              <p className="text-xs text-slate-400">
                Persistent multi-member peer exchange workspace
              </p>
            </div>
          </div>

          <div
            aria-label="Student identification"
            className="px-4 py-2.5 bg-[#071128] border border-[#1A2F5E] rounded-xl text-xs"
          >
            <span className="text-slate-400 font-medium">Student Enrollment No: </span>
            <span className="font-mono font-semibold text-[#38BDF8]">2601040017</span>
          </div>
        </div>
      </footer>

      <BookingModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
        onBooked={loadFeatured}
      />
    </div>
  );
}
