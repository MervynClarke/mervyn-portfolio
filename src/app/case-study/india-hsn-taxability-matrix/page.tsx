import type { Metadata } from "next";
import CaseStudyLayout, { type CaseStudyData } from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "India HSN Taxability Matrix — Mervyn Clarke Jr.",
  description:
    "Case study: an Alteryx workflow that joins every India GST rule to the full HSN hierarchy and produces IGST and CGST taxability matrices, showing which rates are set directly and which are inherited.",
};

const DATA: CaseStudyData = {
  tags: ["Alteryx", "India GST (IGST/CGST)", "HSN Codes", "Category Hierarchies", "Data Engineering"],
  titleLead: "India HSN",
  titleAccent: "Taxability Matrix",
  kicker: "International Tax · Alteryx Automation · Content Validation",
  period: "2026",
  overview:
    "India’s tax content grew fast as new HSN product categories were added. I built an Alteryx workflow that joins every India GST rule to the full HSN hierarchy and produces one IGST/CGST taxability matrix. It shows each category’s rate, the conditions attached to it, and whether that rate is set directly or inherited.",
  context: [
    { label: "Environment", value: "International tax research content for India GST" },
    { label: "Scope", value: "Source integration, hierarchy modeling, inheritance logic, and validation" },
    { label: "Output", value: "Separate IGST and CGST taxability matrices" },
  ],
  problem:
    "India classifies goods for GST using Harmonized System of Nomenclature (HSN) codes. HSN is a four-level hierarchy:",
  problemLevels: [
    { label: "Chapter", detail: "2 digits" },
    { label: "Heading", detail: "4 digits" },
    { label: "Sub-heading", detail: "6 digits" },
    { label: "Tariff item", detail: "8 digits" },
  ],
  problemNote:
    "The tariff item level is specific to India. Services are classified separately under Service Accounting Codes (SAC).",
  problemPointsIntro:
    "In 2026 the VAT research team added a large amount of new content for India HSN categories. The team had no single view of how it fit together:",
  problemPoints: [
    {
      title: "Rates are often inherited.",
      text: "A tariff item may have no rule of its own and take its rate from its sub-heading, heading or chapter. You couldn’t see this without tracing the hierarchy by hand.",
    },
    {
      title: "Rates depend on conditions.",
      text: "The same HSN code can carry several rates, each tied to a different qualifying condition, such as packaged vs. loose/unlabelled goods.",
    },
    {
      title: "Two taxes to review.",
      text: "Integrated GST (IGST, between states) and central GST (CGST, within a state) each needed their own view.",
    },
    {
      title: "Content sits in several product lines.",
      text: "Rules spread across standard, lease and telecom content had to be brought together.",
    },
  ],
  problemClosing:
    "Other countries already had a taxability matrix. India didn’t. Without one, reviewing rate or HS-code changes, answering customer questions and briefing stakeholders all meant manual digging.",
  workLabel: "What I Built",
  workIntro: "An Alteryx workflow with 400+ tools, organized into documented sections:",
  numberedWork: true,
  work: [
    {
      title: "Brought all the sources together",
      text: "Combined India GST taxability rules from three product lines (standard, lease and telecom) with the official HSN/SAC master lists, the internal category tree and a list of active HSN categories that have rules.",
    },
    {
      title: "Rebuilt the HSN hierarchy from the codes themselves",
      text: "Used code length to label each code as chapter, heading, sub-heading or tariff item, then derived each code’s parent at every level. This gives the workflow a complete parent-child tree to walk.",
    },
    {
      title: "Translated rule results into plain language",
      text: "Turned system result codes into Taxable / Non-taxable / Exempt and built a readable “rate combo” for each rule (taxability + rate + qualifying condition).",
    },
    {
      title: "Resolved inheritance level by level",
      text: "Joined rules at the chapter, heading and sub-heading levels, keyed on HSN code and qualifying condition. Where a category has no rule of its own, the workflow fills in the parent’s result and labels it “Inherited.” Built-in cleanup stops labels from stacking up as a rate passes down several levels.",
    },
    {
      title: "Standardized qualifying conditions",
      text: "Combined up to three qualifier names per rule, normalized separators, protected compound terms (for example “and/or” and “Loose/Unlabelled”), and kept conditions in a consistent order so matching rows line up.",
    },
    {
      title: "Flagged coverage gaps",
      text: "Marked whether each level of the hierarchy has its own rule, so researchers can see where content exists and where everything is inherited.",
    },
    {
      title: "Produced one matrix per tax",
      text: "Separate IGST and CGST outputs, one row per category and HSN code, with all distinct rate combinations rolled into a single cell. Researchers can look up by category ID, category range or HSN code.",
    },
    {
      title: "Built for handoff",
      text: "The workflow is documented in place (title, purpose, audience, owner, version notes and a key explaining the HSN structure) so content teams can rerun it after each content update.",
    },
  ],
  tools: ["Alteryx Designer"],
  flow: {
    title: "How It Flows",
    steps: [
      "Rules (standard, lease, telecom) + HSN masters",
      "Build hierarchy: Chapter → Heading → Sub-heading → Tariff item",
      "Resolve inheritance by condition",
      "IGST and CGST matrices",
    ],
  },
  validation: {
    intro:
      "I tested the cases where hierarchy and inheritance logic usually breaks, not easy spot checks:",
    points: [
      "Tariff items with no rule of their own, which must inherit correctly from the nearest parent",
      "HSN codes with several rates, each tied to a different qualifying condition",
      "Parent and child categories that both have rules, where the child’s own rule must win",
      "The same item under IGST vs. CGST",
    ],
  },
  results: [
    {
      lead: "One reference view",
      text: "of India IGST and CGST taxability across the full HSN hierarchy, so researchers no longer have to trace categories one by one.",
    },
    {
      lead: "Inherited rates are visible.",
      text: "Every result is labelled as set directly or inherited.",
    },
    {
      lead: "Repeatable after each content update.",
      text: "The team can rerun the workflow whenever India content changes.",
    },
    { lead: "Covers all HSN codes and all Vertex item categories", text: "for India." },
    {
      lead: "Gave the team a new capability:",
      text: "a matrix that didn’t exist for India before, built from a request for new content rather than to replace an existing process.",
    },
    {
      lead: "Positions the team for the move to HSN+,",
      text: "the next generation of India product classification.",
    },
  ],
  skills: [
    "Alteryx Designer",
    "Hierarchical Data Modeling",
    "Rule Inheritance Logic",
    "Data Normalization",
    "International Indirect Tax",
    "India GST",
    "HSN/SAC Classification",
    "Test Design",
    "Workflow Documentation",
  ],
};

export default function CaseStudyIndiaHsnTaxabilityMatrix() {
  return <CaseStudyLayout data={DATA} />;
}
