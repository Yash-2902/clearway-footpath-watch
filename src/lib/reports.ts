export const STATUSES = ["submitted", "under_review", "resolved"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  resolved: "Resolved",
};

export const CATEGORIES = [
  "parked_vehicle",
  "shop_encroachment",
  "construction",
  "garbage",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABEL: Record<Category, string> = {
  parked_vehicle: "Illegally parked vehicle",
  shop_encroachment: "Shop encroachment",
  construction: "Construction materials",
  garbage: "Garbage",
  other: "Other obstacle",
};

export const CATEGORY_HINT: Record<Category, string> = {
  parked_vehicle: "Cars, bikes or autos parked on the footpath",
  shop_encroachment: "Stalls, displays or signboards blocking the way",
  construction: "Sand, bricks, rods or debris left on the path",
  garbage: "Waste piles or overflowing bins",
  other: "Broken slabs, fallen trees, open drains and more",
};

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}

export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && (STATUSES as readonly string[]).includes(value);
}

export interface Report {
  id: string;
  category: Category;
  description: string;
  address: string;
  lat: number | null;
  lng: number | null;
  status: Status;
  /** Calendar date as YYYY-MM-DD, so it renders the same everywhere. */
  createdOn: string;
  reporter: string;
  photoUrl: string | null;
}

export const CITY_NAME = "Hyderabad";
export const CITY_CENTER = { lat: 17.412, lng: 78.455 };

export const SAMPLE_REPORTS: Report[] = [
  {
    id: "FF-1012",
    category: "parked_vehicle",
    description: "Row of two-wheelers parked across the footpath outside the metro station exit.",
    address: "Ameerpet Metro Station, Exit B",
    lat: 17.4375,
    lng: 78.4483,
    status: "submitted",
    createdOn: "2026-12-10",
    reporter: "Ananya R.",
    photoUrl: null,
  },
  {
    id: "FF-1011",
    category: "shop_encroachment",
    description: "Fruit stalls and crates cover the full width of the pavement during evenings.",
    address: "KPHB Main Road, Kukatpally",
    lat: 17.4948,
    lng: 78.3996,
    status: "under_review",
    createdOn: "2026-12-09",
    reporter: "Sai Kiran",
    photoUrl: null,
  },
  {
    id: "FF-1010",
    category: "construction",
    description:
      "Sand and steel rods dumped on the walkway next to an under-construction office block.",
    address: "Hitech City Road, Madhapur",
    lat: 17.4483,
    lng: 78.3915,
    status: "submitted",
    createdOn: "2026-12-09",
    reporter: "Meghana P.",
    photoUrl: null,
  },
  {
    id: "FF-1009",
    category: "garbage",
    description: "Overflowing bin and waste bags spread over the footpath near the bus stop.",
    address: "Dilsukhnagar Bus Stop",
    lat: 17.3688,
    lng: 78.5247,
    status: "resolved",
    createdOn: "2026-12-07",
    reporter: "Rahul V.",
    photoUrl: null,
  },
  {
    id: "FF-1008",
    category: "shop_encroachment",
    description:
      "Bangle shop displays extend onto the pedestrian lane, forcing people onto the road.",
    address: "Laad Bazaar, near Charminar",
    lat: 17.3616,
    lng: 78.4747,
    status: "under_review",
    createdOn: "2026-12-06",
    reporter: "Farah S.",
    photoUrl: null,
  },
  {
    id: "FF-1007",
    category: "parked_vehicle",
    description: "Cars parked on the footpath in front of a restaurant every weekend.",
    address: "Road No. 12, Banjara Hills",
    lat: 17.4126,
    lng: 78.4482,
    status: "resolved",
    createdOn: "2026-12-05",
    reporter: "Vikram T.",
    photoUrl: null,
  },
  {
    id: "FF-1006",
    category: "other",
    description: "Broken paving slabs and an open drain cover — unsafe for elderly walkers.",
    address: "SP Road, Begumpet",
    lat: 17.4447,
    lng: 78.4664,
    status: "submitted",
    createdOn: "2026-12-04",
    reporter: "Lakshmi N.",
    photoUrl: null,
  },
  {
    id: "FF-1005",
    category: "construction",
    description: "Bricks stacked on the footpath for a compound wall repair.",
    address: "DLF Road, Gachibowli",
    lat: 17.4401,
    lng: 78.3489,
    status: "resolved",
    createdOn: "2026-12-02",
    reporter: "Arjun M.",
    photoUrl: null,
  },
  {
    id: "FF-1004",
    category: "garbage",
    description: "Construction debris and household waste dumped beside the school gate.",
    address: "Chirag Ali Lane, Abids",
    lat: 17.393,
    lng: 78.475,
    status: "under_review",
    createdOn: "2026-11-30",
    reporter: "Deepika K.",
    photoUrl: null,
  },
  {
    id: "FF-1003",
    category: "parked_vehicle",
    description: "Auto-rickshaws use the footpath as a stand near the station entrance.",
    address: "Secunderabad Railway Station Road",
    lat: 17.4399,
    lng: 78.4983,
    status: "resolved",
    createdOn: "2026-11-28",
    reporter: "Imran A.",
    photoUrl: null,
  },
  {
    id: "FF-1002",
    category: "shop_encroachment",
    description: "Tea stall tables and stools block the pavement at the corner.",
    address: "Himayatnagar Main Road",
    lat: 17.401,
    lng: 78.489,
    status: "resolved",
    createdOn: "2026-11-26",
    reporter: "Pooja D.",
    photoUrl: null,
  },
  {
    id: "FF-1001",
    category: "other",
    description: "Fallen tree branch lying across the footpath since the last rain.",
    address: "Women's College Road, Koti",
    lat: 17.385,
    lng: 78.486,
    status: "resolved",
    createdOn: "2026-11-24",
    reporter: "Naveen G.",
    photoUrl: null,
  },
];

export interface ReportStats {
  total: number;
  submitted: number;
  underReview: number;
  resolved: number;
  /** Everything not yet resolved: Submitted + Under Review. */
  pending: number;
}

export function getStats(reports: readonly Pick<Report, "status">[]): ReportStats {
  const submitted = reports.filter((r) => r.status === "submitted").length;
  const underReview = reports.filter((r) => r.status === "under_review").length;
  const resolved = reports.filter((r) => r.status === "resolved").length;
  return {
    total: reports.length,
    submitted,
    underReview,
    resolved,
    pending: submitted + underReview,
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(isoDay: string): string {
  const [y, m, d] = isoDay.split("-");
  const month = MONTHS[Number(m) - 1];
  if (!y || !d || !month) return isoDay;
  return `${Number(d)} ${month} ${y}`;
}

export function toIsoDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
