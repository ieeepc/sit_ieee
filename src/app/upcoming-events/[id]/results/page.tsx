import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { connectDB } from "@/lib/db";
import { findUpcomingEvent } from "@/lib/events";
import { hackzShortlist } from "@/lib/hackz-shortlist";

export const dynamic = "force-dynamic";

type EventItem = {
  _id: string;
  name: string;
  slug?: string;
};

async function getEvent(id: string): Promise<EventItem | null> {
  await connectDB();
  const event = await findUpcomingEvent(id).lean();
  return event ? JSON.parse(JSON.stringify(event)) : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/upcoming-events/[id]/results">): Promise<Metadata> {
  const { id } = await params;
  const event = await getEvent(id);
  return { title: event ? `Results — ${event.name}` : "Results" };
}

export default async function ResultsPage({ params }: PageProps<"/upcoming-events/[id]/results">) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) notFound();
  if (!/hack[- ]?z/i.test(`${event.name} ${event.slug ?? ""}`)) redirect("/upcoming-events");

  return (
    <main className="px-5 py-10 text-text sm:py-14">
      <div className="mx-auto w-full max-w-4xl">
        <Link
          href="/upcoming-events"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text"
        >
          <ArrowLeft size={14} />
          All upcoming events
        </Link>

        <header className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-text-faint">
            {event.name} · Results
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Top 55 <span className="text-gradient">Shortlisted Teams</span>
          </h1>
          <div className="mt-4 max-w-3xl space-y-3">
            <p className="font-display text-lg font-semibold sm:text-xl">
              Congratulations to Our Top 55 Selected Teams!
            </p>
            <p className="text-sm leading-relaxed text-text-muted sm:text-base">
              You made it! Your ideas stood out, your innovation impressed, and now it&apos;s time to turn those ideas
              into reality. The HACK-Z 2026 journey begins here. Get ready to think big, build bold, and create
              something extraordinary. The stage is yours — let&apos;s make innovation happen!
            </p>
            <p className="text-sm leading-relaxed text-text-muted sm:text-base">
              Further communications will be shared via WhatsApp and Gmail.
            </p>
          </div>
        </header>

        <div className="mt-8 overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-b border-border bg-fg/[0.03] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-faint sm:grid-cols-[2.25rem_1fr_1fr]">
            <span>#</span>
            <span>Team name</span>
            <span className="hidden sm:block">Team lead</span>
          </div>
          <ol className="max-h-96 divide-y divide-border/60 overflow-y-auto">
            {hackzShortlist.map(([team, lead], i) => (
              <li
                key={team}
                title={`${team} — ${lead}`}
                className="grid grid-cols-[2.25rem_1fr] items-center gap-x-3 px-4 py-2 text-sm sm:grid-cols-[2.25rem_1fr_1fr]"
              >
                <span className="text-xs tabular-nums text-text-faint">{String(i + 1).padStart(2, "0")}</span>
                <span className="truncate font-medium">{team}</span>
                <span className="col-start-2 truncate text-xs text-text-muted sm:col-start-auto sm:text-sm">
                  <span className="sm:hidden">by </span>
                  {lead}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </main>
  );
}
