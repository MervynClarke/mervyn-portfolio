import type { Metadata } from "next";
import CaseStudyLayout, { type CaseStudyData } from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Exemption Certificate Data Intelligence — Mervyn Clarke Jr.",
  description:
    "Case study: turning raw exemption certificate content-update files into dashboards, field mapping reports, and customer-ready extracts.",
};

const DATA: CaseStudyData = {
  tags: ["Power BI", "Data Engineering", "Exemption Certificates", "AI-Assisted Transformation"],
  titleLead: "Exemption Certificate",
  titleAccent: "Data Intelligence",
  period: "2026",
  overview:
    "I turned raw exemption certificate content-update files into a data source that product and customer-facing teams can reuse. On top of it sit Power BI dashboards, a certificate-number field mapping report, and cleaned extracts that can go straight to customers.",
  context: [
    { label: "Environment", value: "Exemption certificate content and product support" },
    { label: "Role", value: "Principal Advisor, Tax Research" },
    { label: "Scope", value: "Dashboards, data transformation, data quality, and configuration testing" },
  ],
  problem:
    "Exemption certificate content lives inside raw content-update files: hundreds of forms, thousands of form fields, and different field conventions for older and newer forms. Product and customer-facing teams kept needing answers that the data couldn’t easily give, like “which field on each form holds the certificate number, and which exemption type is it?” Each request turned into a manual hunt.",
  workLabel: "What I Built",
  work: [
    {
      title: "Trend and health dashboards (Power BI)",
      text: "Dashboards built directly from content-update data that show how exemption certificate content changes over time, plus a trend view for 2026.",
    },
    {
      title: "Certificate-number field mapping report",
      text: "A transformation that pulls each form’s certificate-number field and exemption type from the content-update files. AI helped strip out unrelated fields. Where AI struggled on older forms, I handled those cases with rules.",
    },
    {
      title: "Data-quality fixes found along the way",
      text: "Fixed upload-form issues and missing federal ID numbers, and flagged forms that were hidden by upload-only settings.",
    },
    {
      title: "Customer-ready extracts",
      text: "Cleaned, tabbed reports that customer-facing teams could share directly, with any column they didn’t need easy to remove.",
    },
    {
      title: "Product configuration support",
      text: "Helped set up and test an “upload your own form” option alongside standard forms in two states, based on an earlier pattern that already worked. I tested every change in a SQL sandbox before release.",
    },
  ],
  tools: ["Power BI", "SQL", "AI-Assisted Transformation"],
  results: [
    "Turned a repeated manual hunt into a reusable data source for product and customer requests",
    "Covers a library of 244 unique exemption certificates across US and Canadian jurisdictions",
    "Mapped exemption reasons to tax-engine reason codes so returns report correctly",
    "Laid the groundwork for a planned enhancement that matches exemption reasons to valid jurisdictions",
  ],
  whyItMatters:
    "Questions about certificate content used to be answered one request at a time. With the data shaped once and kept current, the same source now answers the next question too, and the people closest to customers can serve themselves.",
  skills: [
    "Power BI Dashboard Design",
    "Data Transformation & Modeling",
    "AI-Assisted Data Cleanup with Rule-Based Fallbacks",
    "Data Quality Analysis",
    "Sandbox Testing Before Release",
  ],
};

export default function CaseStudyExemptionCertificateData() {
  return <CaseStudyLayout data={DATA} />;
}
