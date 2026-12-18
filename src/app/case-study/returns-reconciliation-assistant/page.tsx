import type { Metadata } from "next";
import CaseStudyLayout, { type CaseStudyData } from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Returns Reconciliation Assistant — Mervyn Clarke Jr.",
  description:
    "Case study: a Python and Streamlit tool that proves a tax return agrees with its transactions, and flags where the transactions themselves are wrong.",
};

const DATA: CaseStudyData = {
  tags: ["Python", "pandas", "Streamlit", "Plotly", "PyInstaller"],
  titleLead: "Returns Reconciliation",
  titleAccent: "Assistant",
  kicker: "Returns · Data Validation · Python",
  period: "Oct–Dec 2026",
  overview:
    "A tool that proves a tax return agrees with its transactions, and flags where the transactions themselves are wrong.",
  context: [
    { label: "Role", value: "Sole designer and developer" },
    { label: "Timeline", value: "October – December 2026" },
    { label: "Stack", value: "Python, pandas, Streamlit, Plotly, PyInstaller" },
  ],
  problem:
    "Returns analysts checked a filed return by hand. They compared a transaction detail report against a returns export, line by line, to find discrepancies. The work was slow and repetitive, and subtle errors got through. The export is a fixed-width file whose layout is only partly documented, and the two files measure the same sales at different grains.",
  workLabel: "What I Built",
  workIntro:
    "A reconciliation tool with a command line and a Streamlit interface. It runs in three phases:",
  numberedWork: true,
  work: [
    {
      title: "Reconciliation",
      text: "It loads both files, aggregates them to a common grain per tax area, and compares taxable sales, exempt, non-taxable and tax. A root-cause layer then names why a variance exists: out-of-period transactions, credits, rate shifts, all-nontaxable lines and rounding. It reports a cause as “explained” only when one cause covers at least 80% of the variance.",
    },
    {
      title: "Rate and category validation",
      text: "This flips the question from “does the return match the data?” to “is the data itself right?”. Each transaction’s rate is tested against the shipped content database, using that transaction’s own date. Findings include tax charged under a filing category that doesn’t exist for that jurisdiction.",
    },
    {
      title: "Reason-code inventory",
      text: "The export carries no return-form line data, so the tool inventories deduction reason codes. The analyst fills in a map from code to return line, and per-line totals then tie back to the file.",
    },
    {
      title: "Single-file mode",
      text: "It also runs on one file only (the transaction report or the export). A single file still gets rate checks against the content database, with findings split into high and low confidence.",
    },
  ],
  tools: ["Python", "pandas", "Streamlit", "Plotly", "PyInstaller"],
  flow: {
    title: "Three phases",
    steps: [
      "Reconcile return to transactions",
      "Validate rates and categories",
      "Inventory reason codes",
    ],
  },
  sections: [
    {
      title: "Decisions That Mattered",
      points: [
        {
          lead: "Logic before UI.",
          text: "I built and proved the comparison logic in plain pandas before any interface existed.",
        },
        {
          lead: "Use ground truth to arbitrate.",
          text: "I tied every candidate field mapping back to the transaction report and counted exact matches per tax area. 234/234 meant the mapping was right and 96/234 meant it was wrong. That caught four of my own layout mistakes:",
          subpoints: [
            "rows dropped for blank deduction slots (258 false “missing” findings);",
            "a code field read one character too narrow;",
            "another field read at the wrong width;",
            "an invented header block that tied only by accident.",
          ],
        },
        {
          lead: "Know when to max and when to sum.",
          text: "In the export, taxable, exempt and non-taxable amounts repeat in full at every jurisdiction level, so I take the max. Tax is genuinely additive, so I sum it. Summing everything is a plausible-looking mistake that gives wrong totals.",
        },
        {
          lead: "Subsets, not totals, for rates.",
          text: "A jurisdiction’s rate is built from components, and applicability varies by tax area. A rate is valid if it equals the sum of any subset of the live components. Summing all components produced about 2,600 noise rows. The subset test cut that to 148 candidate findings and cleared 13 of 13 apparent under-collections.",
        },
        {
          lead: "Honest confidence.",
          text: "Findings derived from aggregates are marked lower confidence. Penny rounding in derived rates was producing false positives, and handling it removed every false high-confidence finding.",
        },
        {
          lead: "Surface gaps, don’t hide them.",
          text: "74% of deduction value has a blank reason code. The tool reports that rather than guessing.",
        },
      ],
    },
    {
      title: "Delivery",
      position: "afterResults",
      points: [
        "Two routes, because analysts’ machines differ: a ~6 MB launcher for machines with Python, and a ~446 MB frozen build for machines without it.",
        "Development and production were kept separate, and I published only after testing.",
      ],
    },
    {
      title: "What Went Wrong, and What I Learned",
      position: "afterResults",
      points: [
        {
          lead: "A build that wasn’t slow, just hung.",
          text: "Packaging “ran” for 45+ minutes. The sign was one core at 100% and zero file I/O. The packager was importing an unused optional plotting backend that never returned. Excluding it cut the build from 46 minutes to about 3. The lesson is to check I/O, not CPU, before concluding something is working.",
        },
        {
          lead: "Nearly shipping with no rates.",
          text: "The frozen build didn’t bundle the rate cache and resolved its paths wrongly. I caught it by simulating the frozen environment and running a real filing through it, not by trusting the build log.",
        },
        {
          lead: "Wrong guesses, corrected by evidence.",
          text: "I twice told analysts something confidently and then disproved it with the data. Both times I recorded the correction rather than quietly fixing it.",
        },
      ],
    },
    {
      title: "Known Limits",
      position: "afterResults",
      points: [
        "Only single-state filings have been validated, and only the destination record type has been seen.",
        "Unknown reason codes show up as warnings, not errors.",
      ],
    },
  ],
  results: [
    "A real single-state filing (24,482 transaction rows, 234 tax areas) reconciles with zero findings across all four measures (234/234 ties).",
    "The same filing produced 148 rate findings that reconciliation alone would never see. The sharpest was tax charged on a category the jurisdiction doesn’t levy.",
    "State-level rates matched the content database 6,746 of 6,746 times.",
    "Export-only mode raised 55 findings, all marked low confidence, and none was a false high-confidence result.",
    "Reason-code inventory across a 16,103-record, 48-state export.",
    "Five self-contained test suites, all passing.",
  ],
  skills: [
    "Python & pandas",
    "Streamlit App Design",
    "Data Reconciliation",
    "Rate Validation",
    "Reverse-Engineering File Layouts",
    "Packaging & Delivery",
    "Evidence-Based Debugging",
  ],
};

export default function CaseStudyReturnsReconciliationAssistant() {
  return <CaseStudyLayout data={DATA} />;
}
