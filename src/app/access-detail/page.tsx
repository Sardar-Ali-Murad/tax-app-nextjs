"use client";
import { Suspense } from "react";
import AccessDetailContent from "@/components/AccessDetail";

export default function AccessDetailPage() {
  return (
    <Suspense fallback={<div>Loading access detail...</div>}>
      <AccessDetailContent />
    </Suspense>
  );
}
