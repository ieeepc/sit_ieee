import Image from "next/image";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import UpcomingEvent from "@/models/UpcomingEvent";
import Reveal from "@/components/Reveal";
import { formatDate } from "@/lib/utils";
import { isEventOver } from "@/lib/events";
import { CalendarDays, MapPin, ArrowUpRight, Clapperboard, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

type EventItem = {
  _id: string;
  name: string;
  date?: string;
  description: string;
  location?: string;
  registrationLink?: string;
  registrationDeadline?: string;
  poster?: string;
  slug?: string;
  time?: string;
  openRegistration?: boolean;
};

// Events that take on-site registrations get their own Register Now page; others fall back to an external link.
function registerHref(e: EventItem) {
  if (e.openRegistration) return `/upcoming-events/${e.slug || e._id}/register`;
  return e.registrationLink || "";
}

async function getEvents(): Promise<EventItem[]> {
  await connectDB();
  const all: EventItem[] = JSON.parse(JSON.stringify(await UpcomingEvent.find({}).sort({ date: 1 }).lean()));
  const events = all.filter((e) => !isEventOver(e));
  // Mongo sorts missing dates first — keep dated events up front and "TBA" ones at the end.
  return [...events.filter((e) => e.date), ...events.filter((e) => !e.date)];
}

const shortlistedTeams: [team: string, lead: string][] = [
  ["VYROX", "Yashaswini BM"],
  ["BlueBerry", "Harsha T C"],
  ["Neuro automaton", "Sushanth Suresh Nayak"],
  ["TEAM_NEXUS", "BINDUDHARA D"],
  ["Avyukt", "Shreya B"],
  ["Cortexcare", "Ashraf Ali"],
  ["energy detectives", "Mamatha YR"],
  ["ONE WAVE", "Rahul Reddy"],
  ["Codebyte", "Aishwarya K"],
  ["Team LO-KI", "Ganesh H K"],
  ["NexRay", "Prashanth B"],
  ["Mind Mesh", "Shishir B S"],
  ["Smart Squads", "Gurukiran AM"],
  ["ScamBusters", "GR KUSUM"],
  ["PROTOCOL", "Bhuvan k"],
  ["Zero to one", "Harsha Raj A B"],
  ["Lazarus", "Vivek Tiwary"],
  ["team compact", "Mohammed Ebrahim Khan"],
  ["ZENVORA", "Minaaz.k"],
  ["SASI", "Ishwari Umesh Karale"],
  ["BB Squad", "Shilpa Shree K"],
  ["KEVIN", "Amogh S Gudadinni"],
  ["Infinity labs", "S Vishnuprathap"],
  ["spark", "Vijay As"],
  ["codecatalyts", "Sukrutha S"],
  ["Photon Squad", "Suraj Hanamat Herur"],
  ["Pulse Forge", "DhanaShree V"],
  ["hackeverse", "Amruth R"],
  ["Block sovereigns", "Sriharsha N"],
  ["DWI PRATHI", "Prathviraj Prabhu"],
  ["Quantum_Coders", "MOHAMED FAZIL PASHA"],
  ["Hacksmith", "Nayana N"],
  ["Golden Dawn", "Disha kumarswamy"],
  ["Cold & Code", "KR Tejas Kumar"],
  ["THINKERS", "SINCHANA L R"],
  ["Veritix", "Ashwini N S"],
  ["TRACEFORGE", "Rishi N"],
  ["Na'vi", "Likhitha K M"],
  ["Team aura", "Darshini K"],
  ["Code of Duty", "Pruthvi S"],
  ["Byte Builders", "Raksha Sunil"],
  ["BLUENEX", "Gopi Krishna S"],
  ["ABCD", "Nandini S"],
  ["QUADRA X", "suman R"],
  ["CardioNexus", "Kush Aeron"],
  ["Team X", "Navya L R"],
  ["Pub/Sub", "Maria Arshad"],
  ["Rocket", "Kusumitha BS"],
  ["Error 505: Team Missing", "Gahana B M"],
  ["Innovtrix", "Brunda S"],
  ["MADMAX", "DARSHAN G M"],
  ["AI Hurricanes", "Tharun S"],
  ["Bio Blooms", "ANANYA S"],
  ["Runtime Error", "INDU"],
  ["Team NEURONEX", "Nishita S"],
];

export default async function UpcomingEventsPage() {
  const events = await getEvents();
  const [featured, ...rest] = events;
  const isHackZ = !!featured && /hack[- ]?z/i.test(`${featured.name} ${featured.slug ?? ""}`);
  // HACK-Z's featured slot shows the shortlist instead of an event card.
  const featuredPoster = !isHackZ && featured?.poster
    ? { src: featured.poster, width: 1131, height: 1600 }
    : null;

  return (
    <div className="mx-auto w-full px-5 pb-16 pt-4 sm:px-8 sm:pb-20 sm:pt-6 lg:px-12 lg:pb-24">
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-text-faint">What&apos;s next</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Upcoming <span className="text-gradient">Events</span>
        </h1>
      </Reveal>

      {!featured ? (
        <Reveal delay={0.1}>
          <div className="glass-card mt-8 flex flex-col items-center gap-4 rounded-3xl px-8 py-16 text-center sm:py-20">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-cyan/20 to-accent-violet/20 text-accent-cyan">
              <Clapperboard size={28} />
            </span>
            <p className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Stay <span className="text-gradient">Tuned!</span>
            </p>
            <p className="max-w-md text-sm leading-relaxed text-text-muted sm:text-base">
              Something exciting is on its way. Our next workshop, talk or fest is in the making — check back soon or
              follow us on Instagram so you don&apos;t miss the announcement.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              <a
                href="https://www.instagram.com/sit.ieee.photonics.comsoc/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-cyan to-accent-violet px-5 py-2.5 text-sm font-semibold text-on-accent transition-transform hover:scale-[1.03]"
              >
                Follow on Instagram
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </Reveal>
      ) : (
        <>
          <Reveal delay={0.1}>
            {isHackZ ? (
              <article className="glass-card mt-6 overflow-hidden rounded-3xl p-7 sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-text-faint">
                  HACK-Z 2026 · Shortlist announced
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  Top 55 <span className="text-gradient">Shortlisted Teams</span>
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
                  Congratulations to the teams moving ahead in HACK-Z 2026 — the 12-hour national-level hackathon.
                </p>

                <div className="mt-6 overflow-hidden rounded-xl border border-border">
                  <div className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-b border-border bg-fg/[0.03] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-faint sm:grid-cols-[2.25rem_1fr_1fr]">
                    <span>#</span>
                    <span>Team name</span>
                    <span className="hidden sm:block">Team lead</span>
                  </div>
                  <ol className="max-h-96 divide-y divide-border/60 overflow-y-auto">
                    {shortlistedTeams.map(([team, lead], i) => (
                      <li
                        key={team}
                        title={`${team} — ${lead}`}
                        className="grid grid-cols-[2.25rem_1fr] items-center gap-x-3 px-4 py-2 text-sm sm:grid-cols-[2.25rem_1fr_1fr]"
                      >
                        <span className="text-xs tabular-nums text-text-faint">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="truncate font-medium">{team}</span>
                        <span className="col-start-2 truncate text-xs text-text-muted sm:col-start-auto sm:text-sm">
                          <span className="sm:hidden">by </span>
                          {lead}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            ) : (
              <article className="glass-card mt-6 overflow-hidden rounded-3xl">
                {featured.openRegistration && featured.registrationDeadline && (
                  <div className="overflow-hidden bg-gradient-to-r from-accent-rose/20 via-accent-amber/20 to-accent-rose/20 px-4 py-2.5 text-center text-xs font-semibold text-accent-amber sm:text-sm">
                    Hurry! Registration closes on {formatDate(featured.registrationDeadline)}
                  </div>
                )}
                <div className={featuredPoster ? "xl:grid xl:grid-cols-[auto_1fr] xl:items-center" : ""}>
                  {featuredPoster && (
                    <div className="px-4 pt-4 sm:px-8 xl:py-6 xl:pl-6 xl:pr-0">
                      <Image
                        src={featuredPoster.src}
                        alt={featured.name}
                        width={featuredPoster.width}
                        height={featuredPoster.height}
                        sizes="(min-width: 1280px) 360px, (min-width: 640px) 320px, 100vw"
                        className="mx-auto h-auto w-auto max-w-full rounded-2xl sm:max-w-[320px] lg:max-w-[360px] xl:max-h-[calc(100svh-17rem)] xl:max-w-[340px]"
                        priority
                      />
                    </div>
                  )}
                  <div className="mx-auto flex max-w-3xl flex-col p-7 sm:p-10 xl:mx-0">
                    {(featured.date || featured.time || featured.location) && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-accent-cyan sm:text-sm">
                        {featured.date && (
                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={15} />
                            {formatDate(featured.date)}
                          </span>
                        )}
                        {featured.time && (
                          <span className="flex items-center gap-1.5">
                            <Clock size={15} />
                            {featured.time}
                          </span>
                        )}
                        {featured.location && (
                          <span className="flex items-center gap-1.5 text-text-muted">
                            <MapPin size={15} />
                            {featured.location}
                          </span>
                        )}
                      </div>
                    )}
                    <h2 className="mt-3 font-display text-2xl font-semibold sm:text-3xl lg:text-4xl">
                      {featured.name}
                    </h2>
                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-text-muted sm:text-base">
                      {featured.description}
                    </p>
                    {featured.openRegistration ? (
                      <Link
                        href={registerHref(featured)}
                        className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-accent-cyan to-accent-violet px-6 py-3 text-sm font-semibold text-on-accent transition-transform hover:scale-[1.03]"
                      >
                        Register Now
                        <ArrowUpRight size={16} />
                      </Link>
                    ) : featured.registrationLink ? (
                      <a
                        href={featured.registrationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-accent-cyan to-accent-violet px-6 py-3 text-sm font-semibold text-on-accent transition-transform hover:scale-[1.03]"
                      >
                        Register Now
                        <ArrowUpRight size={16} />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            )}
          </Reveal>

          {rest.length > 0 && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {rest.map((e, i) => (
                <Reveal key={e._id} delay={i * 0.06}>
                  <article className="glass-card group flex h-full flex-col overflow-hidden rounded-2xl transition-colors hover:border-border-strong">
                    {e.poster && (
                      <div className="relative h-56 w-full overflow-hidden sm:h-64">
                        <Image
                          src={e.poster}
                          alt={e.name}
                          fill
                          sizes="(min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      {e.date && (
                        <div className="flex items-center gap-2 text-xs font-medium text-accent-cyan">
                          <CalendarDays size={14} />
                          {formatDate(e.date)}
                          {e.time && ` · ${e.time}`}
                        </div>
                      )}
                      <h3 className="mt-2 font-display text-lg font-semibold sm:text-xl">{e.name}</h3>
                      {e.location && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-text-muted">
                          <MapPin size={13} />
                          {e.location}
                        </div>
                      )}
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-text-muted">{e.description}</p>
                      {e.registrationDeadline && (
                        <p className="mt-3 flex items-center gap-1.5 text-xs text-accent-amber">
                          <Clock size={13} />
                          Closes {formatDate(e.registrationDeadline)}
                        </p>
                      )}
                      {registerHref(e) && (
                        <a
                          href={registerHref(e)}
                          {...(e.openRegistration ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                          className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-fg/[0.06] px-4 py-2 text-xs font-semibold transition-colors hover:bg-fg/[0.12]"
                        >
                          Register
                          <ArrowUpRight size={14} />
                        </a>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
