"use client";
import { useState } from "react";
import { StepLayout } from "@/components/StepLayout";
import { apiClient } from "@/lib/apiClient";
import { useAppState } from "@/lib/state";

export default function FinalDeclarationPage() {
  const { nino, taxYear } = useAppState();
  const [localTaxYear, setLocalTaxYear] = useState(taxYear || "");
  const [calculationId, setCalculationId] = useState<string>(typeof window !== 'undefined' ? (sessionStorage.getItem("calculationId") || "") : "");
  const [calculationType, setCalculationType] = useState<string>("crystallisation");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<any | null>(null);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      const token = sessionStorage.getItem("authToken") || "";
      const params = new URLSearchParams({
        nino: nino || "",
        taxYear: localTaxYear,
        calculationId: calculationId || "",
        token,
        calculationType,
      });
      const res = await apiClient.post(`/api/external/finalDeclaration?${params.toString()}`);
      setReceipt(res);
      // Clear sensitive session on success (optional; consider keeping until logout)
      // sessionStorage.removeItem("authToken");
    } catch (e: any) {
      setError(e?.message || "Failed to submit final declaration");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepLayout title="Step 43: Final Declaration" backHref="/calculation" next={
      <button className="btn-primary" onClick={submit} disabled={!nino || !localTaxYear || !calculationId || loading}>{loading ? "Submitting..." : "Submit"}</button>
    }>
      <div className="space-y-4 max-w-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="taxYear">Tax year</label>
            <input id="taxYear" className="input" value={localTaxYear} onChange={(e) => setLocalTaxYear(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="calculationId">Calculation ID</label>
            <input id="calculationId" className="input" value={calculationId} onChange={(e) => setCalculationId(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="calculationType">Calculation type</label>
          <select id="calculationType" className="input" value={calculationType} onChange={(e) => setCalculationType(e.target.value)}>
            <option value="crystallisation">crystallisation</option>
            <option value="intent-to-crystallise">intent-to-crystallise</option>
          </select>
        </div>
        {error && <p className="error">{error}</p>}
        {receipt && (
          <div className="mt-4 border rounded p-4">
            <h3 className="font-semibold mb-2">Submission Receipt</h3>
            <pre className="text-sm overflow-auto whitespace-pre-wrap">{JSON.stringify(receipt, null, 2)}</pre>
          </div>
        )}
      </div>
    </StepLayout>
  );
}
