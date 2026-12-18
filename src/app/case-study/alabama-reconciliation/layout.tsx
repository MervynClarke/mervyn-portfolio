import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Alabama Category Reconciliation Automation \u2014 Mervyn Clarke Jr.",
  description:
    "Case study: Alteryx workflows that reconcile Alabama Farm and Manufacturing tax categories against state rate sheets across 700+ jurisdictions.",
};

export default function CaseStudyRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
