import type { Metadata } from "next";
import CaseStudyLayout, { type CaseStudyData } from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "International VAT Test Data Automation — Mervyn Clarke Jr.",
  description:
    "Case study: a three-stage Alteryx app that generates import-ready VAT return test transactions for any selected country and return, and the plan to rebuild it as a maintainable Python tool with AI-assisted development.",
};

const DATA: CaseStudyData = {
  tags: ["Alteryx Analytic Apps", "VAT Returns", "Test Data Generation", "Python", "Claude Code"],
  titleLead: "International VAT",
  titleAccent: "Test Data Automation",
  kicker: "International Compliance · Alteryx Apps · AI-Assisted Rebuild",
  period: "2025–2026",
  overview:
    "VAT return testing depended on one expert running a manual process of more than ten steps. I built a three-stage Alteryx app that generates import-ready test transactions for any selected country and return. I then planned its rebuild as a maintainable Python tool, using AI-assisted development.",
  context: [
    { label: "Environment", value: "International VAT compliance and returns testing" },
    { label: "Users", value: "The VAT Compliance team" },
    { label: "Output", value: "One import-ready CSV per return" },
  ],
  problem:
    "To confirm that every line of a VAT return fills correctly, the VAT Compliance team imports synthetic test transactions into the returns product. Creating those transactions was:",
  problemPoints: [
    {
      title: "A bottleneck.",
      text: "One person ran the process, and everyone else waited for them to be available.",
    },
    {
      title: "Long and partly undocumented.",
      text: "It took more than ten steps across SQL scripts and manual corrections. A full run could take about 10 hours including overnight jobs, with 3 to 4 hours of hands-on work.",
    },
    {
      title: "High-frequency, wide-impact work.",
      text: "The request listed 22 affected users and a daily need, an estimated ~600 hours a year, or about half of one full-time role.",
    },
  ],
  workLabel: "What I Built",
  workIntro:
    "A three-stage Alteryx analytic app (~900 tools), published for self-service use. The output is one import-ready CSV per return, in the format the business already used.",
  numberedWork: true,
  work: [
    {
      title: "Jurisdiction selection",
      text: "Users pick a returns database, a content-details report (or regenerate it on the spot) and one or more countries. The app caches the reference tables and builds the list of supported returns.",
    },
    {
      title: "Return selection",
      text: "Users pick returns. The app unpacks them, attaches form IDs and builds the list of return line codes.",
    },
    {
      title: "Test-data generation",
      text: "Creates one synthetic transaction for every line code and tax code combination. Each transaction gets the correct rate lookup with a fallback to the standard rate; exempt and zero-rated handling; randomized basis amounts with tax calculated to the cent; purchase vs. sales and goods vs. services logic; cross-border purchase transactions paired with their matching sister transaction; usage categories parsed from free-text content; and customer/vendor partner data and recoverability (random or fixed).",
    },
    {
      title: "Iterated with the business",
      text: "Four rounds of updates between late 2025 and mid-2026. These added an interactive interface, country and return filters, editable customer and vendor data, line-code selection, recoverability options and on-demand report regeneration.",
    },
  ],
  tools: ["Alteryx Designer", "Alteryx Analytic Apps", "SQL", "Python", "Claude Code"],
  flow: {
    title: "How the app flows",
    steps: [
      "Pick returns database, report and countries",
      "Pick returns and line codes",
      "Generate one transaction per line code and tax code",
      "Import-ready CSV per return",
    ],
  },
  results: [
    {
      lead: "Five countries’ returns imported without errors:",
      text: "Türkiye, Latvia, France, Hungary and Japan.",
    },
    {
      lead: "Turned an expert-dependent process into a self-service app.",
      text: "Any user can choose a country and return and generate test data without waiting on one person.",
    },
    {
      lead: "Found and documented a data gap:",
      text: "some countries, including India, are missing from the source content-details data. A fallback design is under way.",
    },
    "Targets a process estimated at ~600 hours a year.",
  ],
  nextSteps: {
    title: "What’s Next: AI-Assisted Rebuild (December 2026)",
    intro:
      "The prototype proved the concept but is hard to maintain: about 900 tools, hard-coded values and dependence on shared servers. I wrote a full project history and a rebuild plan for a Python application:",
    points: [
      "Every hard-coded value made configurable",
      "Reproducible runs using a random seed",
      "Acceptance tests based on the five countries already proven",
    ],
    closing:
      "I also wrote a complete Claude Code brief. It covers the data sources, an 88-column output layout, every transformation rule taken from the Alteryx logic, known defects and open questions. Claude Code is told to read the original workflows first and flag anywhere they differ from the brief.",
  },
  skills: [
    "Alteryx Analytic Apps",
    "International VAT",
    "Test Data Design",
    "Requirements Discovery",
    "Technical Documentation",
    "Python",
    "Claude Code",
    "AI-Assisted Development",
  ],
};

export default function CaseStudyInternationalVatTestData() {
  return <CaseStudyLayout data={DATA} />;
}
