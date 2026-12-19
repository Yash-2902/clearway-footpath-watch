import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, CircleCheck, LoaderCircle, LocateFixed, MapPin, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { MapView } from "@/components/map-view";
import { CATEGORY_ICON } from "@/components/report-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CATEGORIES,
  CATEGORY_HINT,
  CATEGORY_LABEL,
  isCategory,
  type Category,
  type Report,
} from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const TITLE = "Report an obstruction – Footpath Fix";
const DESCRIPTION =
  "Report a blocked footpath with a photo, a category and its location using GPS, a map pin or an address.";

export const Route = createFileRoute("/report")({
  validateSearch: z.object({ category: z.string().optional() }),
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
  component: ReportPage,
});

const NO_REPORTS: Report[] = [];

function ReportPage() {
  const search = Route.useSearch();
  const { addReport } = useReports();
  const searchedCategory = isCategory(search.category) ? search.category : null;

  const [category, setCategory] = useState<Category | null>(searchedCategory);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [reporter, setReporter] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [errors, setErrors] = useState<{ category?: string; location?: string }>({});
  const [submitted, setSubmitted] = useState<Report | null>(null);

  useEffect(() => {
    setCategory(searchedCategory);
  }, [searchedCategory]);

  function useGps() {
    if (!("geolocation" in navigator)) {
      toast.error("GPS isn't available on this device. Please type the address instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPin({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setErrors((e) => (e.category ? { category: e.category } : {}));
        setLocating(false);
        toast.success("Location captured");
      },
      () => {
        setLocating(false);
        toast.error("Couldn't get your location. Drop a pin on the map or type the address.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function onPhoto(file: File | undefined) {
    if (!file) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(URL.createObjectURL(file));
  }

  function reset() {
    setCategory(null);
    setDescription("");
    setAddress("");
    setReporter("");
    setPhotoUrl(null);
    setPin(null);
    setErrors({});
    setSubmitted(null);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: { category?: string; location?: string } = {};
    if (!category) next.category = "Please choose what is blocking the footpath.";
    if (!pin && !address.trim()) {
      next.location = "Please add a location: use GPS, drop a pin on the map or type an address.";
    }
    setErrors(next);
    if (!category || next.location) return;

    const report = addReport({
      category,
      description: description.trim() || "No description provided.",
      address:
        address.trim() ||
        (pin ? `Pinned location (${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)})` : ""),
      lat: pin?.lat ?? null,
      lng: pin?.lng ?? null,
      reporter: reporter.trim() || "Anonymous",
      photoUrl,
    });
    setSubmitted(report);
    window.scrollTo({ top: 0 });
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-status-resolved-soft text-status-resolved-fg">
          <CircleCheck className="size-8" />
        </div>
        <h1 className="mt-6 text-3xl font-extrabold">Report submitted</h1>
        <p className="mt-3 text-muted-foreground">
          Thank you for helping keep footpaths clear. Your report ID is
        </p>
        <p className="mt-3 inline-block rounded-xl bg-secondary px-5 py-2 font-display text-2xl font-extrabold text-primary">
          {submitted.id}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full">
            <Link to="/track" search={{ q: submitted.id }}>
              Track this report
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full">
            <Link to="/map">View on map</Link>
          </Button>
          <Button size="lg" variant="ghost" className="rounded-full" onClick={reset}>
            Report another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Report an obstruction</h1>
      <p className="mt-2 text-muted-foreground">
        Tell us what is blocking the footpath and where. It takes under a minute.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-6">
        <fieldset className="rounded-2xl border border-border bg-card p-5">
          <legend className="px-1 text-sm font-semibold">1. What is blocking the footpath?</legend>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
            {CATEGORIES.map((c) => {
              const Icon = CATEGORY_ICON[c];
              const active = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(c);
                    setErrors((e) => (e.location ? { location: e.location } : {}));
                  }}
                  className={cn(
                    "grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                    active
                      ? "border-primary bg-secondary ring-2 ring-primary/30"
                      : "border-border hover:border-primary/60",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-10 items-center justify-center rounded-lg",
                      active ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{CATEGORY_LABEL[c]}</span>
                    <span className="block text-xs text-muted-foreground">{CATEGORY_HINT[c]}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {errors.category && (
            <p role="alert" className="mt-3 text-sm font-medium text-destructive">
              {errors.category}
            </p>
          )}
        </fieldset>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm font-semibold">2. Add a photo and details</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-[11rem_minmax(0,1fr)]">
            <div>
              {photoUrl ? (
                <div className="relative">
                  <img
                    src={photoUrl}
                    alt="Selected obstruction"
                    className="h-40 w-full rounded-xl object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(photoUrl);
                      setPhotoUrl(null);
                    }}
                    aria-label="Remove photo"
                    className="absolute top-2 right-2 flex size-8 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <label className="flex h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input bg-muted text-center text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary">
                  <Camera className="size-6" />
                  <span className="font-medium">Upload photo</span>
                  <span className="text-xs">or take one now</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="sr-only"
                    onChange={(e) => onPhoto(e.target.files?.[0])}
                  />
                </label>
              )}
            </div>
            <div className="space-y-3">
              <div>
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Bikes parked across the whole footpath near the bus stop"
                  rows={3}
                  maxLength={400}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="reporter">Your name (optional)</Label>
                <Input
                  id="reporter"
                  value={reporter}
                  onChange={(e) => setReporter(e.target.value)}
                  placeholder="Anonymous"
                  maxLength={60}
                  className="mt-1.5"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm font-semibold">3. Where is it?</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end">
            <Button
              type="button"
              variant="secondary"
              onClick={useGps}
              disabled={locating}
              className="h-10 rounded-full"
            >
              {locating ? <LoaderCircle className="animate-spin" /> : <LocateFixed />}
              Use my GPS location
            </Button>
            <div>
              <Label htmlFor="address">Address or landmark</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setErrors((er) => (er.category ? { category: er.category } : {}));
                }}
                placeholder="e.g. Opposite City Mall, Ameerpet"
                maxLength={120}
                className="mt-1.5 h-10"
              />
            </div>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            {pin
              ? `Pin set at ${pin.lat.toFixed(5)}, ${pin.lng.toFixed(5)} — tap the map to move it.`
              : "Or tap the map to drop a pin so your report shows on the map."}
          </p>
          <MapView
            reports={NO_REPORTS}
            picked={pin}
            onPick={(lat, lng) => {
              setPin({ lat, lng });
              setErrors((er) => (er.category ? { category: er.category } : {}));
            }}
            label="Tap to choose the obstruction location"
            className="mt-2 h-64"
          />
          {errors.location && (
            <p role="alert" className="mt-3 text-sm font-medium text-destructive">
              {errors.location}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" className="h-12 w-full rounded-full text-base">
          Submit report
        </Button>
      </form>
    </div>
  );
}
