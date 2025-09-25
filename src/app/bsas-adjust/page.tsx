"use client";
import { useState, useEffect } from "react";
import { StepLayout } from "@/components/StepLayout";
import { apiClient } from "@/lib/apiClient";
import { useAppState } from "@/lib/state";
import { useRouter } from "next/navigation";

export default function BsasAdjustPage() {
  const { nino, taxYear, hmrcToken } = useAppState();
  const [calculationId, setCalculationId] = useState<string>("");
  const [localTaxYear, setLocalTaxYear] = useState<string>(taxYear || "");
  const [adjustmentIncome, setAdjustmentIncome] = useState<string>("");
  const [adjustmentExpense, setAdjustmentExpense] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const cid = sessionStorage.getItem("calculationId") || "";
    setCalculationId(cid);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const token = hmrcToken || (typeof window !== "undefined" ? sessionStorage.getItem("hmrcToken") : "") || "";
      const params = new URLSearchParams({
        nino: nino || "",
        calculationId: calculationId || "",
        token,
        taxYear: localTaxYear || "",
      });
      const body: any = {
        adjustments: {
          income: Number(adjustmentIncome || 0),
          expenses: Number(adjustmentExpense || 0),
        },
      };
      await apiClient.post(`/api/external/bsasSelfEmploymentAdjust?${params.toString()}`, body);
      router.push("/dividends");
    } catch (e: any) {
      setError(e?.message || "Failed to submit BSAS adjustments");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepLayout title="Step 24: BSAS Adjustments" backHref="/bsas-trigger" next={null}>
      <form onSubmit={onSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="label" htmlFor="calculationId">Calculation ID</label>
          <input id="calculationId" className="input" value={calculationId} onChange={(e) => setCalculationId(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="taxYear">Tax year</label>
          <input id="taxYear" className="input" value={localTaxYear} onChange={(e) => setLocalTaxYear(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="adjIncome">Income adjustment</label>
          <input id="adjIncome" type="number" step="0.01" className="input" value={adjustmentIncome} onChange={(e) => setAdjustmentIncome(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="adjExpense">Expense adjustment</label>
          <input id="adjExpense" type="number" step="0.01" className="input" value={adjustmentExpense} onChange={(e) => setAdjustmentExpense(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Submitting..." : "Next"}
        </button>
      </form>
    </StepLayout>
  );
}
