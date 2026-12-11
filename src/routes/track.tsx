import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Search } from "lucide-react";
import { z } from "zod";

import { ReportThumb, StatusBadge, StatusSteps } from "@/components/report-bits";
import { Input } from "@/components/ui/input";
import { CATEGORY_LABEL, formatDate } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";

const TITLE = "Track a report – Footpath Fix";
const DESCRIPTION =
  "Look up any footpath obstruction report by its ID or area and see whether it is Submitted, Under Review or Resolved.";

export const Route = createFileRoute("/track")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TrackPage,
});

function TrackPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { reports } = useReports();

  const query = (q ?? "").trim().toLowerCase();
  const results = query
    ? reports.filter((r) =>
        [r.id, r.address, CATEGORY_LABEL[r.category]].some((v) => v.toLowerCase().includes(query)),
      )
    : reports;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Track reports</h1>
      <p className="mt-2 text-muted-foreground">
        Search by report ID (for example FF-1012), area or type of obstruction.
      </p>

      <div className="relative mt-6">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          aria-label="Search reports"
          value={q ?? ""}
          onChange={(e) => {
            const value = e.target.value;
            void navigate({
              to: ".",
              search: (prev) => ({ ...prev, q: value || undefined }),
              replace: true,
            });
          }}
          placeholder="Search by ID, area or type"
          className="h-12 rounded-full bg-card pl-11 text-base"
        />
      </div>

      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        {results.length} {results.length === 1 ? "report" : "reports"}
      </p>

      {results.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-input bg-card p-10 text-center">
          <p className="font-semibold">No reports match “{q}”</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Check the ID, or{" "}
            <Link to="/report" className="font-semibold text-primary hover:underline">
              submit a new report
            </Link>
            .
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {results.map((report) => (
            <li key={report.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                <ReportThumb report={report} className="size-14" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-primary">{report.id}</p>
                  <h2 className="truncate text-base font-bold">
                    {CATEGORY_LABEL[report.category]}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="truncate">{report.address}</span>
                  </p>
                </div>
                <StatusBadge
                  status={report.status}
                  className="col-span-2 justify-self-start sm:col-span-1"
                />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{report.description}</p>
              <div className="mt-4 rounded-xl bg-muted p-4">
                <StatusSteps status={report.status} />
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Reported on {formatDate(report.createdOn)} by {report.reporter}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
