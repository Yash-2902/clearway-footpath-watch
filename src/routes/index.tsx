import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Camera,
  CircleCheck,
  Clock,
  FileText,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { MapView } from "@/components/map-view";
import { CATEGORY_ICON, ReportThumb, StatusBadge, StatusSteps } from "@/components/report-bits";
import {
  CATEGORIES,
  CATEGORY_HINT,
  CATEGORY_LABEL,
  CITY_NAME,
  formatDate,
  getStats,
} from "@/lib/reports";
import { useReports } from "@/lib/reports-store";

const TITLE = "Footpath Fix – Report blocked footpaths in your city";
const DESCRIPTION =
  "Spot a blocked footpath? Report it in under a minute with a photo and location, then track it until it is cleared.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STEPS = [
  {
    icon: Camera,
    title: "Snap a photo",
    text: "Take a picture of the obstruction and choose what is blocking the footpath.",
  },
  {
    icon: MapPin,
    title: "Add the location",
    text: "Use your phone's GPS, drop a pin on the map or type the address yourself.",
  },
  {
    icon: ShieldCheck,
    title: "Track the fix",
    text: "Follow your report from Submitted to Under Review to Resolved.",
  },
];

function Index() {
  const { reports } = useReports();
  const stats = getStats(reports);
  const latest = reports[0];
  const recent = reports.slice(0, 4);

  return (
    <div>
      <section className="bg-hero text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-12 pb-24 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:items-center md:pt-20 md:pb-32">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
              <span className="size-1.5 rounded-full bg-primary-foreground" aria-hidden />
              Pedestrian safety for {CITY_NAME}
            </p>
            <h1 className="mt-5 text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-6xl">
              Blocked footpath?
              <br />
              Report it. Get it fixed.
            </h1>
            <p className="mt-5 max-w-xl text-base text-primary-foreground/85 sm:text-lg">
              Footpath Fix lets citizens report parked vehicles, encroachments, debris and garbage
              on footpaths — and follow every report until the path is clear again.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-primary shadow-soft transition-transform hover:-translate-y-0.5"
              >
                Report an obstruction
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/40 px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
              >
                <MapPin className="size-4" />
                View the map
              </Link>
            </div>
          </div>

          {latest && (
            <div className="rounded-3xl bg-card p-5 text-card-foreground shadow-soft sm:p-6">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Latest report
              </p>
              <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <ReportThumb report={latest} />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{CATEGORY_LABEL[latest.category]}</p>
                  <p className="truncate text-sm text-muted-foreground">{latest.address}</p>
                </div>
              </div>
              <p className="mt-4 line-clamp-2 text-sm text-muted-foreground">
                {latest.description}
              </p>
              <div className="mt-5 rounded-2xl bg-muted p-4">
                <StatusSteps status={latest.status} />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span>{latest.id}</span>
                <span>{formatDate(latest.createdOn)}</span>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto -mt-14 max-w-6xl px-4" aria-label="Report numbers">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Total reports", value: stats.total, icon: FileText },
            { label: "Resolved", value: stats.resolved, icon: CircleCheck },
            { label: "Pending", value: stats.pending, icon: Clock },
          ].map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <s.icon className="size-5" />
              </div>
              <div>
                <p className="font-display text-3xl leading-none font-extrabold">{s.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold sm:text-3xl">How it works</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Three quick steps — no account needed.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <step.icon className="size-5" />
                </span>
                <span className="text-sm font-semibold text-muted-foreground">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-secondary/50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-2xl font-bold sm:text-3xl">What can you report?</h2>
          <p className="mt-2 text-muted-foreground">Tap a category to start a report.</p>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
            {CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICON[category];
              return (
                <Link
                  key={category}
                  to="/report"
                  search={{ category }}
                  className="group rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-soft"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold">{CATEGORY_LABEL[category]}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{CATEGORY_HINT[category]}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Live obstruction map</h2>
              <p className="mt-2 text-muted-foreground">Reports across {CITY_NAME}.</p>
            </div>
            <Link to="/map" className="shrink-0 text-sm font-semibold text-primary hover:underline">
              Open full map
            </Link>
          </div>
          <MapView reports={reports} zoom={11} className="mt-6 h-80 sm:h-96" />
        </div>

        <div>
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold sm:text-3xl">Recent reports</h2>
            <Link
              to="/track"
              className="shrink-0 text-sm font-semibold text-primary hover:underline"
            >
              See all
            </Link>
          </div>
          <ul className="mt-6 space-y-3">
            {recent.map((report) => (
              <li key={report.id}>
                <Link
                  to="/track"
                  search={{ q: report.id }}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-3.5 transition-colors hover:border-primary"
                >
                  <ReportThumb report={report} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {CATEGORY_LABEL[report.category]}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{report.address}</p>
                  </div>
                  <StatusBadge status={report.status} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="bg-hero rounded-3xl px-6 py-10 text-center text-primary-foreground sm:px-10 sm:py-14">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Every footpath deserves to be walkable.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/85">
            It takes less than a minute to report an obstruction near you.
          </p>
          <Link
            to="/report"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-primary"
          >
            Start a report
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
