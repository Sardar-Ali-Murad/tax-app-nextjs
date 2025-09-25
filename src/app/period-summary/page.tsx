"use client";
import { useEffect, useState } from "react";
import { StepLayout } from "@/components/StepLayout";
import { apiClient } from "@/lib/apiClient";
import { useAppState } from "@/lib/state";
import { useRouter } from "next/navigation";

export default function PeriodSummaryPage() {
  const { nino, businessId, hmrcToken } = useAppState();
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [turnover, setTurnover] = useState<string>("");
  const [otherIncome, setOtherIncome] = useState<string>("");
  const [expenses, setExpenses] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    setFromDate(sessionStorage.getItem("period_from") || "");
    setToDate(sessionStorage.getItem("period_to") || "");
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const token = hmrcToken || (typeof window !== "undefined" ? sessionStorage.getItem("hmrcToken") : "") || "";
      const params = new URLSearchParams({ nino: nino || "", businessId: businessId || "", token });
      const body: any = {
        fromDate,
        toDate,
        incomes: {
          turnover: Number(turnover || 0),
          other: Number(otherIncome || 0),
        },
        expenses: {
          consolidatedExpenses: Number(expenses || 0),
        },
      };
      await apiClient.post(`/api/external/selfEmploymentPeriod?${params.toString()}`, body);
      router.push("/annual-submission");
    } catch (e: any) {
      setError(e?.message || "Failed to submit period summary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StepLayout title="Step 10: Self-Employment Period Summary" backHref="/obligations" next={null}>
      <form onSubmit={onSubmit} className="space-y-4 max-w-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="from">From date</label>
            <input id="from" type="date" className="input" value={fromDate} onChange={(e) => setFromDate(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="to">To date</label>
            <input id="to" type="date" className="input" value={toDate} onChange={(e) => setToDate(e.target.value)} required />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="turnover">Turnover</label>
          <input id="turnover" type="number" step="0.01" className="input" value={turnover} onChange={(e) => setTurnover(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="otherIncome">Other income</label>
          <input id="otherIncome" type="number" step="0.01" className="input" value={otherIncome} onChange={(e) => setOtherIncome(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="expenses">Consolidated expenses</label>
          <input id="expenses" type="number" step="0.01" className="input" value={expenses} onChange={(e) => setExpenses(e.target.value)} />
        </div>

        {error && <p className="error">{error}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Next"}
        </button>
      </form>
    </StepLayout>
  );
}
