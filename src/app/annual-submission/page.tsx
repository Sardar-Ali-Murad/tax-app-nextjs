"use client";
import { useState, useEffect } from "react";
import { StepLayout } from "@/components/StepLayout";
import { apiClient } from "@/lib/apiClient";
import { useAppState } from "@/lib/state";
import { useRouter } from "next/navigation";

export default function AnnualSubmissionPage() {
  const { nino, businessId, taxYear, setTaxYear, hmrcToken } = useAppState();
  const [localTaxYear, setLocalTaxYear] = useState(taxYear || "");
  const [capitalAllowances, setCapitalAllowances] = useState<string>("");
  const [balancingCharges, setBalancingCharges] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!localTaxYear) {
      const ty = sessionStorage.getItem("taxYear") || "";
      setLocalTaxYear(ty);
    }
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const token = hmrcToken || (typeof window !== "undefined" ? sessionStorage.getItem("hmrcToken") : "") || "";
      const params = new URLSearchParams({
        nino: nino || "",
        businessId: businessId || "",
        taxYear: localTaxYear,
        token,
      });
      const body: any = {
        allowances: {
          capitalAllowances: Number(capitalAllowances || 0),
        },
        adjustments: {
          balancingCharges: Number(balancingCharges || 0),
        },
      };
      await apiClient.put(`/api/external/self-employment/annual/${encodeURIComponent(localTaxYear)}?${params.toString()}`, body);
      setTaxYear(localTaxYear);
      router.push("/bsas-trigger");
    } catch (e: any) {
      setError(e?.message || "Failed to submit annual submission");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepLayout title="Step 16: Annual Submission" backHref="/period-summary" next={null}>
      <form onSubmit={onSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="label" htmlFor="taxYear">Tax year (e.g., 2023-24)</label>
          <input id="taxYear" className="input" value={localTaxYear} onChange={(e) => setLocalTaxYear(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="capitalAllowances">Capital allowances</label>
          <input id="capitalAllowances" type="number" step="0.01" className="input" value={capitalAllowances} onChange={(e) => setCapitalAllowances(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="balancingCharges">Balancing charges</label>
          <input id="balancingCharges" type="number" step="0.01" className="input" value={balancingCharges} onChange={(e) => setBalancingCharges(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Next"}
        </button>
      </form>
    </StepLayout>
  );
}
