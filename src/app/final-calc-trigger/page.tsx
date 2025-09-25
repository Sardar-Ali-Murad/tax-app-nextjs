"use client";
import { useState } from "react";
import { StepLayout } from "@/components/StepLayout";
import { apiClient } from "@/lib/apiClient";
import { useAppState } from "@/lib/state";
import { useRouter } from "next/navigation";

export default function FinalCalcTriggerPage() {
  const { nino, taxYear } = useAppState();
  const [localTaxYear, setLocalTaxYear] = useState(taxYear || "");
  const [calculationType, setCalculationType] = useState<string>("crystallisation");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const trigger = async () => {
    setError(null);
    setLoading(true);
    try {
      const token = sessionStorage.getItem("authToken") || "";
      const params = new URLSearchParams({
        nino: nino || "",
        taxYear: localTaxYear,
        token,
        calculationType,
      });
      const res = await apiClient.post(`/api/external/triggerFinal?${params.toString()}`);
      const calculationId = res?.calculationId || res?.data?.calculationId || res?.id;
      if (calculationId) sessionStorage.setItem("calculationId", calculationId);
      sessionStorage.setItem("taxYear", localTaxYear);
      router.push("/calculation");
    } catch (e: any) {
      setError(e?.message || "Failed to trigger final calculation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepLayout title="Step 34: Trigger Final Calculation" backHref="/dividends" next={
      <button className="btn-primary" onClick={trigger} disabled={!localTaxYear || loading}>{loading ? "Triggering..." : "Next"}</button>
    }>
      <div className="space-y-4 max-w-lg">
        <div>
          <label className="label" htmlFor="taxYear">Tax year</label>
          <input id="taxYear" className="input" value={localTaxYear} onChange={(e) => setLocalTaxYear(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="calculationType">Calculation type</label>
          <select id="calculationType" className="input" value={calculationType} onChange={(e) => setCalculationType(e.target.value)}>
            <option value="crystallisation">crystallisation</option>
            <option value="intent-to-crystallise">intent-to-crystallise</option>
          </select>
          <p className="help">Select per HMRC documentation.</p>
        </div>
        {error && <p className="error">{error}</p>}
      </div>
    </StepLayout>
  );
}
