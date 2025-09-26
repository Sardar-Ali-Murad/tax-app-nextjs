"use client";
import { Suspense } from "react";
import BusinessDetailContent from "@/components/BusinessDetail";

export default function BusinessDetailPage() {
  return (
    <Suspense fallback={<div>Loading business detail...</div>}>
      <BusinessDetailContent />
    </Suspense>
  );
}
