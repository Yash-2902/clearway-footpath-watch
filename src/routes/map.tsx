import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";

import { MapView } from "@/components/map-view";
import { ReportThumb, StatusBadge, STATUS_DOT } from "@/components/report-bits";
import {
  CATEGORIES,
  CATEGORY_LABEL,
  CITY_NAME,
  STATUSES,
  STATUS_LABEL,
  isCategory,
  isStatus,
} from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const TITLE = "Obstruction map – Footpath Fix";
const DESCRIPTION = `Interactive map of reported footpath obstructions in ${CITY_NAME}, filterable by status and type.`;

export const Route = createFileRoute("/map")({
  validateSearch: z.object({ status: z.string().optional(), category: z.string().optional() }),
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
  component: MapPage,
});

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function MapPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { reports } = useReports();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const status = isStatus(search.status) ? search.status : null;
  const category = isCategory(search.category) ? search.category : null;

  const visible = reports.filter(
    (r) => (!status || r.status === status) && (!category || r.category === category),
  );
  const onMap = visible.filter((r) => r.lat !== null && r.lng !== null);

  const setStatus = (value: string | undefined) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, status: value }), replace: true });
  const setCategory = (value: string | undefined) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, category: value }), replace: true });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Obstruction map</h1>
      <p className="mt-2 text-muted-foreground">
        {onMap.length} of {reports.length} reports shown across {CITY_NAME}. Tap a pin for details.
      </p>

      <div className="mt-6 space-y-2.5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          <Chip active={!status} onClick={() => setStatus(undefined)}>
            All statuses
          </Chip>
          {STATUSES.map((s) => (
            <Chip key={s} active={status === s} onClick={() => setStatus(s)}>
              <span className={cn("size-2 rounded-full", STATUS_DOT[s])} aria-hidden />
              {STATUS_LABEL[s]}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          <Chip active={!category} onClick={() => setCategory(undefined)}>
            All types
          </Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c} active={category === c} onClick={() => setCategory(c)}>
              {CATEGORY_LABEL[c]}
            </Chip>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <MapView
          reports={visible}
          selectedId={selectedId}
          wheelZoom
          className="h-[26rem] lg:h-[38rem]"
        />

        <div className="lg:max-h-[38rem] lg:overflow-y-auto lg:pr-1">
          {visible.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-input bg-card p-8 text-center text-sm text-muted-foreground">
              No reports match these filters.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {visible.map((report) => {
                const hasPin = report.lat !== null && report.lng !== null;
                return (
                  <li key={report.id}>
                    <button
                      type="button"
                      disabled={!hasPin}
                      onClick={() => setSelectedId(report.id)}
                      aria-label={
                        hasPin ? `Show ${report.id} on the map` : `${report.id} has no map pin`
                      }
                      className={cn(
                        "grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border bg-card p-3.5 text-left transition-colors hover:border-primary disabled:cursor-not-allowed disabled:hover:border-border",
                        selectedId === report.id
                          ? "border-primary ring-2 ring-primary/25"
                          : "border-border",
                      )}
                    >
                      <ReportThumb report={report} />
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-primary">{report.id}</span>
                          <StatusBadge status={report.status} />
                        </div>
                        <p className="mt-1 truncate text-sm font-semibold">
                          {CATEGORY_LABEL[report.category]}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {report.lat === null ? `${report.address} · no map pin` : report.address}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
