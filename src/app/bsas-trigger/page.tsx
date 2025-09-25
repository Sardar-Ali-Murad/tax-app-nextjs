"use client";
import { useState, useEffect } from "react";
import { StepLayout } from "@/components/StepLayout";
import { apiClient } from "@/lib/apiClient";
import { useAppState } from "@/lib/state";
import { useRouter } from "next/navigation";

export default function BsasTriggerPage() {
  const { nino, businessId, taxYear, hmrcToken } = useAppState();
  const [localTaxYear, setLocalTaxYear] = useState(taxYear || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const trigger = async () => {
    setError(null);
    setLoading(true);
    try {
      const token = hmrcToken || (typeof window !== "undefined" ? sessionStorage.getItem("hmrcToken") : "") || "";
      const params = new URLSearchParams({ nino: nino || "", token });
      // Body may include context per backend; sending minimal payload
      const res = await apiClient.post(`/api/external/bsasTrigger?${params.toString()}`, { businessId, taxYear: localTaxYear });
      const calculationId = res?.calculationId || res?.id || res?.data?.calculationId;
      if (calculationId) {
        sessionStorage.setItem("calculationId", calculationId);
      }
      router.push("/bsas-adjust");
    } catch (e: any) {
      setError(e?.message || "Failed to trigger BSAS");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepLayout title="Step 22: Trigger BSAS" backHref="/annual-submission" next={
      <button className="btn-primary" onClick={trigger} disabled={!localTaxYear || loading}>{loading ? "Triggering..." : "Next"}</button>
    }>
      <div className="space-y-4 max-w-lg">
        <div>
          <label className="label" htmlFor="taxYear">Tax year (e.g., 2023-24)</label>
          <input id="taxYear" className="input" value={localTaxYear} onChange={(e) => setLocalTaxYear(e.target.value)} required />
        </div>
        {error && <p className="error">{error}</p>}
      </div>
    </StepLayout>
  );
}
