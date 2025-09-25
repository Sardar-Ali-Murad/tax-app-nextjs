"use client";
import { useEffect, useState } from "react";
import { StepLayout } from "@/components/StepLayout";
import { apiClient } from "@/lib/apiClient";
import { useAppState } from "@/lib/state";
import { useRouter } from "next/navigation";

export default function ObligationsPage() {
  const { nino, hmrcToken } = useAppState();
  const [obligations, setObligations] = useState<any[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchObligations = async () => {
      setError(null);
      setLoading(true);
      try {
        const token = hmrcToken || (typeof window !== "undefined" ? sessionStorage.getItem("hmrcToken") : "") || "";
        const params = new URLSearchParams({ nino: nino || "", token });
        const res = await apiClient.get(`/api/external/getObligationDetail?${params.toString()}`);
        const items = res?.obligations || res?.data || res || [];
        setObligations(Array.isArray(items) ? items : []);
      } catch (e: any) {
        setError(e?.message || "Failed to load obligations");
      } finally {
        setLoading(false);
      }
    };
    if (nino) fetchObligations();
  }, [nino]);

  const onContinue = () => {
    if (selected == null) return;
    const ob = obligations[selected];
    if (ob) {
      const from = ob.from || ob.start || ob.periodStart || ob.startDate || "";
      const to = ob.to || ob.end || ob.periodEnd || ob.endDate || "";
      sessionStorage.setItem("period_from", from);
      sessionStorage.setItem("period_to", to);
      // Default tax year if not set, user can adjust later
      if (!sessionStorage.getItem("taxYear")) {
        // HMRC uses YYYY-YY; simple heuristic from end date year
        try {
          const y = new Date(to).getFullYear();
          const yy = String((y + 1) % 100).padStart(2, "0");
          sessionStorage.setItem("taxYear", `${y}-${yy}`);
        } catch {}
      }
      router.push("/period-summary");
    }
  };

  return (
    <StepLayout
      title="Step 4: Obligations"
      backHref="/business-details"
      next={<button className="btn-primary" onClick={onContinue} disabled={selected == null}>Next</button>}
    >
      {loading && <p>Loading obligations...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && obligations.length > 0 && (
        <ul className="space-y-3">
          {obligations.map((o, idx) => (
            <li key={idx} className="border rounded p-3">
              <label className="flex items-center gap-3">
                <input type="radio" name="obligation" onChange={() => setSelected(idx)} />
                <div>
                  <p className="font-medium">{o.obligationType || o.status || "Period"}</p>
                  <p className="text-sm text-gray-600">{(o.from || o.start)} → {(o.to || o.end)}</p>
                </div>
              </label>
            </li>
          ))}
        </ul>
      )}
      {!loading && obligations.length === 0 && <p className="help">No obligations found.</p>}
    </StepLayout>
  );
}
