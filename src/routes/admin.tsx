import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleCheck, Clock, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { CATEGORY_ICON, ReportThumb, StatusBadge } from "@/components/report-bits";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATEGORIES,
  CATEGORY_LABEL,
  STATUSES,
  STATUS_LABEL,
  formatDate,
  getStats,
  isStatus,
} from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const TITLE = "Admin dashboard – Footpath Fix";
const DESCRIPTION =
  "Review footpath obstruction reports, update their status and see totals for resolved and pending reports.";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({ status: z.string().optional() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const search = Route.useSearch();
  const { reports, updateStatus, deleteReport } = useReports();
  const stats = getStats(reports);
  const filter = isStatus(search.status) ? search.status : null;
  const rows = filter ? reports.filter((r) => r.status === filter) : reports;
  const rate = stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0;
  const maxCategory = Math.max(
    1,
    ...CATEGORIES.map((c) => reports.filter((r) => r.category === c).length),
  );

  const cards = [
    {
      label: "Total reports",
      value: stats.total,
      icon: FileText,
      tone: "bg-secondary text-primary",
    },
    {
      label: "Resolved reports",
      value: stats.resolved,
      icon: CircleCheck,
      tone: "bg-status-resolved-soft text-status-resolved-fg",
    },
    {
      label: "Pending reports",
      value: stats.pending,
      icon: Clock,
      tone: "bg-status-submitted-soft text-status-submitted-fg",
    },
  ];

  const tabs = [
    { key: null, label: "All", count: stats.total },
    { key: "submitted" as const, label: STATUS_LABEL.submitted, count: stats.submitted },
    { key: "under_review" as const, label: STATUS_LABEL.under_review, count: stats.underReview },
    { key: "resolved" as const, label: STATUS_LABEL.resolved, count: stats.resolved },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Admin dashboard</h1>
      <p className="mt-2 text-muted-foreground">Review reports and update their status.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            data-testid={`stat-${card.label.split(" ")[0]?.toLowerCase()}`}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5"
          >
            <div
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-xl",
                card.tone,
              )}
            >
              <card.icon className="size-6" />
            </div>
            <div>
              <p className="font-display text-3xl leading-none font-extrabold">{card.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-bold">Resolution rate</h2>
          <p className="mt-3 font-display text-4xl font-extrabold text-primary">{rate}%</p>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div
              className="bg-status-resolved"
              style={{ width: `${stats.total ? (stats.resolved / stats.total) * 100 : 0}%` }}
            />
            <div
              className="bg-status-review"
              style={{ width: `${stats.total ? (stats.underReview / stats.total) * 100 : 0}%` }}
            />
            <div
              className="bg-status-submitted"
              style={{ width: `${stats.total ? (stats.submitted / stats.total) * 100 : 0}%` }}
            />
          </div>
          <ul className="mt-4 space-y-1.5 text-sm">
            <li className="flex justify-between">
              <span className="text-muted-foreground">Resolved</span>
              <span className="font-semibold">{stats.resolved}</span>
            </li>
            <li className="flex justify-between">
              <span className="text-muted-foreground">Under Review</span>
              <span className="font-semibold">{stats.underReview}</span>
            </li>
            <li className="flex justify-between">
              <span className="text-muted-foreground">Submitted</span>
              <span className="font-semibold">{stats.submitted}</span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-bold">Reports by type</h2>
          <ul className="mt-4 space-y-3">
            {CATEGORIES.map((c) => {
              const count = reports.filter((r) => r.category === c).length;
              const Icon = CATEGORY_ICON[c];
              return (
                <li
                  key={c}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-sm"
                >
                  <Icon className="size-4 text-primary" aria-hidden />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{CATEGORY_LABEL[c]}</p>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(count / maxCategory) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="font-semibold tabular-nums">{count}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Manage reports</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter reports by status">
          {tabs.map((tab) => (
            <Link
              key={tab.label}
              to="/admin"
              search={tab.key ? { status: tab.key } : {}}
              replace
              aria-current={filter === tab.key ? "true" : undefined}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                filter === tab.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-foreground",
              )}
            >
              {tab.label} ({tab.count})
            </Link>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-input bg-card p-10 text-center text-sm text-muted-foreground">
          No reports here.
        </p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {rows.map((report) => (
            <li
              key={report.id}
              data-testid={`row-${report.id}`}
              className="grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
            >
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <ReportThumb report={report} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-primary">{report.id}</span>
                    <StatusBadge status={report.status} />
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold">
                    {CATEGORY_LABEL[report.category]} · {report.address}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {formatDate(report.createdOn)} · {report.reporter} · {report.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={report.status}
                  onValueChange={(value) => {
                    if (!isStatus(value)) return;
                    updateStatus(report.id, value);
                    toast.success(`${report.id} marked ${STATUS_LABEL[value]}`);
                  }}
                >
                  <SelectTrigger
                    className="h-9 w-full md:w-40"
                    aria-label={`Status for ${report.id}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Delete ${report.id}`}
                      className="shrink-0"
                    >
                      <Trash2 />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete report {report.id}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This removes the report from the map, tracking and the dashboard.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          deleteReport(report.id);
                          toast.success(`${report.id} deleted`);
                        }}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
