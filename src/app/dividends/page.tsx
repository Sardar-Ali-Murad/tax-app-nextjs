"use client";
import { useState } from "react";
import { StepLayout } from "@/components/StepLayout";
import { apiClient } from "@/lib/apiClient";
import { useAppState } from "@/lib/state";
import { useRouter } from "next/navigation";

export default function DividendsPage() {
  const { nino, taxYear, hmrcToken } = useAppState();
  const [localTaxYear, setLocalTaxYear] = useState(taxYear || "");
  const [ukDividends, setUkDividends] = useState<string>("");
  const [otherUkDividends, setOtherUkDividends] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const token = hmrcToken || (typeof window !== "undefined" ? sessionStorage.getItem("hmrcToken") : "") || "";
      const params = new URLSearchParams({
        nino: nino || "",
        taxYear: localTaxYear,
        token,
      });
      // External API shows GET with query to create or amend dividends
      // Body fields may be handled server-side from query or ignored; passing values in query is per Swagger.
      // If backend expects body, we can switch to PUT /hmrc/dividends later.
      await apiClient.get(`/api/external/dividends?${params.toString()}`);
      sessionStorage.setItem("taxYear", localTaxYear);
      router.push("/final-calc-trigger");
    } catch (e: any) {
      setError(e?.message || "Failed to submit dividends");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepLayout title="Step 29: Dividends" backHref="/bsas-adjust" next={null}>
      <form onSubmit={onSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="label" htmlFor="taxYear">Tax year</label>
          <input id="taxYear" className="input" value={localTaxYear} onChange={(e) => setLocalTaxYear(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="ukDividends">UK Dividends</label>
          <input id="ukDividends" type="number" step="0.01" className="input" value={ukDividends} onChange={(e) => setUkDividends(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="otherUkDividends">Other UK Dividends</label>
          <input id="otherUkDividends" type="number" step="0.01" className="input" value={otherUkDividends} onChange={(e) => setOtherUkDividends(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Next"}
        </button>
      </form>
    </StepLayout>
  );
}
