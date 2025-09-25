"use client";
import { useEffect, useState } from "react";
import { StepLayout } from "@/components/StepLayout";
import { apiClient } from "@/lib/apiClient";
import { useAppState } from "@/lib/state";
import { useRouter } from "next/navigation";

export default function CalculationPage() {
  const { nino, taxYear } = useAppState();
  const [localTaxYear, setLocalTaxYear] = useState(taxYear || "");
  const [calculationId, setCalculationId] = useState<string>("");
  const [result, setResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    setCalculationId(sessionStorage.getItem("calculationId") || "");
    setLocalTaxYear((s) => s || sessionStorage.getItem("taxYear") || "");
  }, []);

  const retrieve = async () => {
    setError(null);
    setLoading(true);
    try {
      const token = sessionStorage.getItem("authToken") || "";
      const params = new URLSearchParams({
        nino: nino || "",
        taxYear: localTaxYear || "",
        calculationId: calculationId || "",
        token,
      });
      const data = await apiClient.get(`/api/external/calculations?${params.toString()}`);
      setResult(data);
    } catch (e: any) {
      setError(e?.message || "Failed to retrieve calculation");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (nino && localTaxYear && calculationId) retrieve();
  }, [nino, localTaxYear, calculationId]);

  const onNext = () => router.push("/final-declaration");

  return (
    <StepLayout title="Step 38: Calculation Result" backHref="/final-calc-trigger" next={
      <button className="btn-primary" onClick={onNext} disabled={!result}>Next</button>
    }>
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label" htmlFor="nino">NINO</label>
            <input id="nino" className="input" value={nino || ""} readOnly />
          </div>
          <div>
            <label className="label" htmlFor="taxYear">Tax year</label>
            <input id="taxYear" className="input" value={localTaxYear} onChange={(e) => setLocalTaxYear(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="calcId">Calculation ID</label>
            <input id="calcId" className="input" value={calculationId} onChange={(e) => setCalculationId(e.target.value)} />
          </div>
        </div>
        <button className="btn-primary" onClick={retrieve} disabled={loading || !nino || !localTaxYear || !calculationId}>
          {loading ? "Loading..." : "Refresh Calculation"}
        </button>

        {error && <p className="error">{error}</p>}

        {result && (
          <div className="mt-4 border rounded p-4">
            <h3 className="font-semibold mb-2">Summary</h3>
            <pre className="text-sm overflow-auto whitespace-pre-wrap">{JSON.stringify(result?.summary || result, null, 2)}</pre>
          </div>
        )}
      </div>
    </StepLayout>
  );
}
