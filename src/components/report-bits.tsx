import {
  Car,
  Check,
  Construction,
  Store,
  Trash2,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

import { STATUSES, STATUS_LABEL, type Category, type Report, type Status } from "@/lib/reports";
import { cn } from "@/lib/utils";

export const CATEGORY_ICON: Record<Category, LucideIcon> = {
  parked_vehicle: Car,
  shop_encroachment: Store,
  construction: Construction,
  garbage: Trash2,
  other: TriangleAlert,
};

const STATUS_BADGE: Record<Status, string> = {
  submitted: "bg-status-submitted-soft text-status-submitted-fg",
  under_review: "bg-status-review-soft text-status-review-fg",
  resolved: "bg-status-resolved-soft text-status-resolved-fg",
};

export const STATUS_DOT: Record<Status, string> = {
  submitted: "bg-status-submitted",
  under_review: "bg-status-review",
  resolved: "bg-status-resolved",
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        STATUS_BADGE[status],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", STATUS_DOT[status])} aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function ReportThumb({ report, className }: { report: Report; className?: string }) {
  const Icon = CATEGORY_ICON[report.category];
  if (report.photoUrl) {
    return (
      <img
        src={report.photoUrl}
        alt={`Photo for report ${report.id}`}
        className={cn("size-12 shrink-0 rounded-xl object-cover", className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary",
        className,
      )}
      aria-hidden
    >
      <Icon className="size-5" />
    </div>
  );
}

/** Three-step progress: Submitted → Under Review → Resolved. */
export function StatusSteps({ status }: { status: Status }) {
  const current = STATUSES.indexOf(status);
  return (
    <ol className="flex items-start" aria-label={`Progress: ${STATUS_LABEL[status]}`}>
      {STATUSES.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center gap-1.5 text-center">
            {i > 0 && (
              <span
                className={cn(
                  "absolute top-3 right-1/2 h-0.5 w-full -translate-y-1/2",
                  done ? "bg-primary" : "bg-border",
                )}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-6 items-center justify-center rounded-full border-2 text-[11px] font-bold",
                done
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              {done ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span
              className={cn(
                "text-[11px] leading-tight font-medium",
                i === current ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {STATUS_LABEL[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
