import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { SAMPLE_REPORTS, toIsoDay, type Category, type Report, type Status } from "./reports";

export interface NewReport {
  category: Category;
  description: string;
  address: string;
  lat: number | null;
  lng: number | null;
  reporter: string;
  photoUrl: string | null;
}

interface ReportsValue {
  reports: Report[];
  addReport: (input: NewReport) => Report;
  updateStatus: (id: string, status: Status) => void;
  deleteReport: (id: string) => void;
}

const ReportsContext = createContext<ReportsValue | null>(null);

// Sample-data store kept in memory for the demo; swap for a backend later.
export function ReportsProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<Report[]>(SAMPLE_REPORTS);
  const counter = useRef(1012);

  const addReport = useCallback((input: NewReport) => {
    counter.current += 1;
    const report: Report = {
      ...input,
      id: `FF-${counter.current}`,
      status: "submitted",
      createdOn: toIsoDay(new Date()),
    };
    setReports((prev) => [report, ...prev]);
    return report;
  }, []);

  const updateStatus = useCallback((id: string, status: Status) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  }, []);

  const deleteReport = useCallback((id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const value = useMemo(
    () => ({ reports, addReport, updateStatus, deleteReport }),
    [reports, addReport, updateStatus, deleteReport],
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports(): ReportsValue {
  const value = useContext(ReportsContext);
  if (!value) throw new Error("useReports must be used inside ReportsProvider");
  return value;
}
