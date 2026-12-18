// ─── Navigation ───
export const NAV_LINKS = [
  { label: "Impact", href: "#impact" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Toolkit", href: "#toolkit" },
  { label: "About", href: "#about" },
  { label: "Beyond Work", href: "#beyond" },
  { label: "Contact", href: "#contact" },
] as const;

// ─── Hero Stats ───
export interface Stat {
  display: string;
  label: string;
  numericValue: number;
  prefix?: string;
  suffix?: string;
  /** Shown as-is instead of counting up (used for [bracket] placeholders) */
  text?: string;
}

export const STATS: Stat[] = [
  {
    display: "$330K+",
    label: "Erroneous Tax Recovered via Automation",
    numericValue: 330,
    prefix: "$",
    suffix: "K+",
  },
  {
    display: "[X] hrs/yr",
    label: "Hours Returned to the Business Across [N] Automations (\u2248[X] FTE)",
    numericValue: 0,
    text: "[X] hrs/yr",
  },
  {
    display: "~1% \u2192 [X]%",
    label: "Content Test Coverage per Release",
    numericValue: 0,
    text: "~1% \u2192 [X]%",
  },
  {
    display: "~600",
    label: "Hours/Year of Expert-Dependent VAT Work Made Self-Service",
    numericValue: 600,
    prefix: "~",
  },
  {
    display: "50+",
    label: "Hours of Manual Review Saved per Release",
    numericValue: 50,
    suffix: "+",
  },
  { display: "12+", label: "Years in Indirect Tax", numericValue: 12, suffix: "+" },
];

// ─── Experience / Timeline ───
export interface Experience {
  infusionNumber: number;
  infusionTitle: string;
  title: string;
  company: string;
  period: string;
  location: string;
  description: string;
  highlights: string[];
  tags: string[];
  /** Optional role progression within one company, newest first */
  ladder?: { title: string; period?: string }[];
  /** Optional caption shown under the ladder */
  ladderCaption?: string;
}

export const EXPERIENCE: Experience[] = [
  {
    infusionNumber: 6,
    infusionTitle: "The Deepest Brew",
    title: "Principal Advisor, Tax Research",
    company: "Vertex Inc.",
    period: "July 2019 \u2013 Present",
    location: "King of Prussia, PA (Remote)",
    description:
      "This is where everything converges \u2014 accounting knowledge, data science, automation craft, and AI vision.",
    ladder: [
      { title: "Principal Advisor, Tax Research", period: "October 2026 \u2013 Present" },
      { title: "Senior Lead Tax Solutions Analyst" },
      { title: "Tax Solutions Analyst, Principal I" },
      { title: "Tax Solutions Analyst IV" },
      { title: "Tax Technology Analyst II" },
    ],
    ladderCaption: "Five roles in seven years.",
    highlights: [
      "Took content test coverage from ~1% manual spot-sampling to a statistically defensible baseline by designing automated regression and QA frameworks that generate millions of scenario-level test records, cutting release risk and saving 50+ hours of manual review per release",
      "Turned an expert-dependent VAT test-data process (an estimated ~600 hours a year, about half a full-time role) into a self-service app; five countries\u2019 returns imported without errors",
      "Brought AI into tax research with governance built in: Copilot Studio agents consolidate 60+ source documents for authority lookup and legislative change monitoring, under a traceability standard that ties every AI-assisted conclusion to its primary source",
      "Built and run the executive automation scorecard (Power BI) that gives leadership one view of automation projects, time saved and ROI",
      "Turn US state and local sales and use tax research into the taxability rules and tax determination logic inside the Vertex engine, partnering with Product and Engineering leadership; extended coverage to Canada and a growing set of VAT/GST jurisdictions",
      "Lead exemption certificate content across US and Canadian jurisdictions (244 unique certificates): exemption reasons mapped to tax-engine reason codes so returns report correctly, content health tracked in Power BI, and subject-matter expert shaping an AI-driven certificate update tool",
      "Made unstructured primary authority (statutes, government publications, taxing-authority websites) queryable by building Alteryx, SQL and Python pipelines that normalize it into tax content",
      "Led three different teams of 5\u20136 professionals at different points in my Vertex career, and regularly lead cross-functional programs across Tax, Product, Engineering and Finance to ship automation and content initiatives",
      "Ran intake and delivery planning as Agile Coach, and set documentation standards and reusable playbooks",
      "Mentored 20+ analysts and researchers, including mentees who went on to manager roles",
    ],
    tags: [
      "Alteryx",
      "Python",
      "SQL",
      "Power BI",
      "Tableau",
      "Claude",
      "Copilot Studio",
      "Power Automate",
      "Jira",
      "REST APIs",
    ],
  },
  {
    infusionNumber: 5,
    infusionTitle: "The First Automation",
    title: "Tax Technology Analyst",
    company: "DLL, De Lage Landen Financial Services",
    period: "December 2016 \u2013 June 2019",
    location: "Wayne, PA",
    description:
      "This is where Mervyn discovered the power of building systems, not just using them.",
    highlights: [
      "Led automated solution using Vertex\u2019s Batch Client Interface to reverse $330,000+ in erroneous tax",
      "Supported 20+ UAT events with script creation and tax department collaboration",
      "Partnered with Finance and IT to plan, test, and deploy solutions to production",
      "Mentored and cross-trained incoming team members and project teams",
      "Implemented and administered Vertex in-house for an equipment leasing and finance business, owning sales and use tax configuration and product taxability mappings",
      "Diagnosed systematic posting errors across a multi-million-record transaction dataset and built the automated fix that recovered $330,000+",
      "Translated tax requirements into functional requirements and production configuration; defined data standards and acceptance criteria",
    ],
    tags: ["Vertex O Series", "Batch Automation", "UAT", "Mentoring"],
  },
  {
    infusionNumber: 4,
    infusionTitle: "Growing Roots",
    title: "Sales Tax Accountant",
    company: "DLL, De Lage Landen Financial Services",
    period: "March 2015 \u2013 May 2016",
    location: "Greater Philadelphia Area",
    description:
      "Deepening tax knowledge, seeing the full lifecycle of sales tax operations.",
    highlights: [
      "Managed sales tax compliance and reporting processes",
      "Developed deeper understanding of indirect tax workflows and regulations",
    ],
    tags: ["Sales Tax", "Compliance", "Reporting"],
  },
  {
    infusionNumber: 3,
    infusionTitle: "The Entry Point",
    title: "Tax Administrator",
    company: "DLL (via Randstad)",
    period: "December 2014 \u2013 March 2015",
    location: "Greater Philadelphia Area",
    description: "Contract role that opened the door to a career in tax technology.",
    highlights: [
      "Administered tax operations for a global financial services company",
      "Gained foundational exposure to enterprise tax systems and processes",
    ],
    tags: ["Tax Administration", "Financial Services"],
  },
  {
    infusionNumber: 2,
    infusionTitle: "The Global Lens",
    title: "Staff Accountant",
    company: "Citco Fund Services",
    period: "September 2014 \u2013 October 2014",
    location: "Malvern, PA",
    description:
      "Exposure to worldwide hedge funds under GAAP and IFRS. Monthly financial highlights, share rolls, and regulatory reporting.",
    highlights: [
      "Exposed to worldwide hedge funds following GAAP and IFRS accounting practices",
      "Completed monthly financial highlights and share roll for multiple funds",
      "Worked on monthly regulatory reporting Private Fund Forms for domestic and offshore funds",
      "Analyzed raw data within Excel and manipulated data into core financial statements",
    ],
    tags: ["GAAP", "IFRS", "Hedge Funds", "Financial Reporting"],
  },
  {
    infusionNumber: 1,
    infusionTitle: "The First Leaves",
    title: "Student Manager \u00b7 Director of Tea House Operations \u00b7 VITA Tax Preparer",
    company: "Penn State University",
    period: "2010 \u2013 2014",
    location: "University Park, PA",
    description:
      "Where it all began \u2014 managing dining for 2,000 guests, directing tea house operations, and preparing taxes for the community.",
    highlights: [
      "Managed dining operations for up to 2,000 guests at Findlay Dining Commons",
      "Directed Tea House Operations \u2014 redesigned accounting system, built inventory tracking, grew Gong Fu Cha Club",
      "VITA Tax Preparer: contributed $1,001,189 in federal, state, and local refunds to the local community",
      "IRS VITA/TCE certified in advanced, basic, and ethical conduct",
      "Trained student employees and coordinated with senior managers across hospitality operations",
    ],
    tags: [
      "Leadership",
      "Gong Fu Cha",
      "VITA",
      "Accounting",
      "Hospitality",
    ],
  },
];

// ─── Projects ───
export interface Project {
  title: string;
  emoji: string;
  /** Optional anchor id for the card, so other cards can link to it */
  anchorId?: string;
  /** Optional teaser shown on the collapsed card (defaults to the problem text) */
  summary?: string;
  problem: string;
  approach: string;
  /** Optional heading override for the approach block (default "Approach") */
  approachLabel?: string;
  /** Optional bullet list shown under the approach paragraph */
  approachPoints?: string[];
  impact: string;
  /** Optional bullet list shown under the impact paragraph */
  impactPoints?: string[];
  /** Optional dated addendum, e.g. "2026 Evolution" */
  update?: { title: string; points: string[]; seeAlso?: { label: string; href: string } };
  stack: string[];
  category: string;
  pdfUrl?: string;
  link?: string;
  caseStudyUrl?: string;
}

export const PROJECTS: Project[] = [
  {
    title: "Returns Reconciliation Assistant",
    emoji: "\uD83E\uDDFE",
    anchorId: "returns-reconciliation-assistant",
    summary:
      "A tool that proves a tax return agrees with its transactions, and flags where the transactions themselves are wrong. A real single-state filing of 24,482 transaction rows reconciles with zero findings across all four measures, and the same filing surfaced 148 rate findings that reconciliation alone would never see.",
    problem:
      "Returns analysts checked a filed return by hand, comparing a transaction detail report against a returns export line by line to find discrepancies. The work was slow and repetitive, and subtle errors got through. The export is a fixed-width file whose layout is only partly documented, and the two files measure the same sales at different grains.",
    approach:
      "A reconciliation tool with a command line and a Streamlit interface, built and proved in plain pandas before any interface existed. It runs in three phases:",
    approachLabel: "What I Built",
    approachPoints: [
      "Reconciliation: aggregates both files to a common grain per tax area and compares taxable sales, exempt, non-taxable and tax. A root-cause layer names why a variance exists, and only calls it \u201Cexplained\u201D when one cause covers at least 80% of the variance.",
      "Rate and category validation: flips the question from \u201Cdoes the return match the data?\u201D to \u201Cis the data itself right?\u201D by testing each transaction\u2019s rate against the shipped content database, on that transaction\u2019s own date.",
      "Reason-code inventory: the analyst maps deduction reason codes to return lines, and per-line totals then tie back to the file.",
      "Also runs on one file only, with rate findings split into high and low confidence.",
    ],
    impact: "",
    impactPoints: [
      "A real single-state filing (24,482 transaction rows, 234 tax areas) reconciles with zero findings across all four measures (234/234 ties)",
      "148 rate findings on the same filing that reconciliation alone would never see, including tax charged on a category the jurisdiction doesn\u2019t levy",
      "State-level rates matched the content database 6,746 of 6,746 times",
      "Five self-contained test suites, all passing",
    ],
    stack: ["Python", "pandas", "Streamlit", "Plotly", "PyInstaller"],
    category: "Returns \u00b7 Data Validation \u00b7 Python",
    caseStudyUrl: "/case-study/returns-reconciliation-assistant",
  },

  {
    title: "Exemption Certificate Data Intelligence",
    emoji: "\uD83D\uDCD1",
    problem:
      "Exemption certificate content lives inside raw content-update files: hundreds of forms, thousands of form fields, and different field conventions for older and newer forms. Product and customer-facing teams kept needing answers that the data couldn\u2019t easily give, like \u201Cwhich field on each form holds the certificate number, and which exemption type is it?\u201D Each request turned into a manual hunt.",
    approach:
      "I turned the content-update files into a data source people could reuse, then built the dashboards, reports, and tested configuration on top of it.",
    approachLabel: "What I Built",
    approachPoints: [
      "Trend and health dashboards (Power BI): dashboards built directly from content-update data that show how exemption certificate content changes over time, plus a trend view for 2026.",
      "Certificate-number field mapping report: a transformation that pulls each form\u2019s certificate-number field and exemption type from the content-update files. AI helped strip out unrelated fields. Where AI struggled on older forms, I handled those cases with rules.",
      "Data-quality fixes found along the way: fixed upload-form issues and missing federal ID numbers, and flagged forms that were hidden by upload-only settings.",
      "Customer-ready extracts: cleaned, tabbed reports that customer-facing teams could share directly, with any column they didn\u2019t need easy to remove.",
      "Product configuration support: helped set up and test an \u201Cupload your own form\u201D option alongside standard forms in two states, based on an earlier pattern that already worked. I tested every change in a SQL sandbox before release.",
    ],
    impact: "",
    impactPoints: [
      "Turned a repeated manual hunt into a reusable data source for product and customer requests",
      "Covers a library of 244 unique exemption certificates across US and Canadian jurisdictions",
      "Mapped exemption reasons to tax-engine reason codes so returns report correctly",
      "Laid the groundwork for a planned enhancement that matches exemption reasons to valid jurisdictions",
    ],
    stack: ["Power BI", "SQL", "AI-Assisted Transformation", "Data Engineering"],
    category: "Power BI \u00b7 Data Engineering \u00b7 Exemption Certificates",
    caseStudyUrl: "/case-study/exemption-certificate-data",
  },

  {
    title: "Content Quality Initiative (CQI)",
    emoji: "\uD83C\uDFAF",
    problem:
      "Leadership wanted a way to measure the quality and value of tax research content. The hard part was choosing measures that reflect real customer value without pushing teams toward the wrong behavior.",
    approach: "",
    approachLabel: "What I Did",
    approachPoints: [
      "Rapid data pulls: used product knowledge and technical skills to pull large volumes of content data quickly so the initiative had real numbers to work from.",
      "Measurement design guidance: argued for weighting taxability rules by impact. One rule can drive several tax determinations or govern many child categories, so counting rules alone is misleading.",
      "Guarding against metric gaming: warned that rewarding high volumes of \u201Csimple rules\u201D would push teams back to duplicate rules for each transaction type. I recommended choosing measures carefully, bringing in the right stakeholders, and defining the behaviors we expect up front.",
    ],
    impact: "",
    impactPoints: [
      "Received peer recognition through the company\u2019s recognition program for \u201Cawesome work on the CQI project,\u201D specifically for using strong technical skills and product knowledge to pull large amounts of data quickly",
    ],
    stack: ["Data Analysis", "Measurement Strategy", "Content Governance"],
    category: "Data Analysis \u00b7 Measurement Strategy \u00b7 Content Governance",
    caseStudyUrl: "/case-study/content-quality-initiative",
  },

  {
    title: "AI-Enabled Content Testing Automation",
    emoji: "\uD83E\uDD16",
    problem:
      "Tax Research content testing relied on manual test data creation and validation. Testers identified rules from spreadsheets, interpreted rule features individually, and manually entered data into Vertex O Series. This approach created high dependency on individual SMEs, limited scalability, inconsistent execution, and resulted in as little as ~1% of content being tested.",
    approach:
      "Designed AI-assisted automation to generate and validate test transactions at scale. Migrated legacy, manual workflows into standardized tooling using Alteryx Designer, Copilot-assisted Python and SQL, and structured rule inputs. The solution analyzes rule features, applies special categories, and programmatically generates Vertex-ready XML based on configurable grouping strategies (Country, State, Jurisdiction, or Rule ID).",
    impact:
      "Reduced single-person dependency and transformed content testing from selective, manual validation into a scalable, coverage-driven model. Test coverage increased significantly beyond prior ~1% levels, enabling validation of hundreds of rules per execution, while saving about 40 hours a month (~500 a year) in test design effort, separate from the 50+ hours of manual review saved per release. The solution materially improved consistency, maintainability, and reduced both technology and operational risk.",
    impactPoints: [
      "Millions of scenario-level test records; coverage lifted from ~1% to a statistically defensible baseline; 50+ hours of manual review saved per release; edge cases and conflicting outcomes caught before release.",
    ],
    update: {
      title: "2026 Evolution",
      points: [
        "Customer-scenario XML workflow: added support for all 100 flex code fields and 50 numeric flex fields, plus the option to force a transaction type (sale, lease or rental). Testers can now copy real customer scenarios exactly.",
        "Jurisdiction lookup app (Alteryx): a self-service app that looks up the tax area ID for each jurisdiction straight from the content database. It is an input to the XML builder macro, so brand-new jurisdictions (such as a new special district taking effect mid-year) get picked up right away. Users no longer have to ask for manual lookups.",
        "Validated against live changes: confirmed end to end with a newly created district, from the new-jurisdiction report all the way to a generated XML test case.",
        "Next: scheduling the workflow so it runs on its own.",
      ],
    },
    stack: ["Alteryx Designer", "Python", "SQL", "Copilot"],
    category: "Automation · AI · Tax Research",
    pdfUrl: "/Case_Study_AI_Enabled_Content_Testing_Automation.pdf",
    caseStudyUrl: "/case-study/ai-content-testing",
  },

  {
    title: "International VAT Test Data Automation",
    emoji: "\uD83C\uDF0D",
    anchorId: "international-vat-test-data-automation",
    summary:
      "VAT return testing depended on one expert running a manual process of more than ten steps. I built a three-stage Alteryx app that generates import-ready test transactions for any selected country and return. I then planned its rebuild as a maintainable Python tool, using AI-assisted development.",
    problem:
      "To confirm that every line of a VAT return fills correctly, the VAT Compliance team imports synthetic test transactions into the returns product. Creating those transactions was a bottleneck: one person ran the process, and everyone else waited for them to be available. It took more than ten steps across SQL scripts and manual corrections, and was partly undocumented. A full run could take about 10 hours including overnight jobs, with 3 to 4 hours of hands-on work. The request listed 22 affected users and a daily need, an estimated ~600 hours a year, or about half of one full-time role.",
    approach:
      "A three-stage Alteryx analytic app (~900 tools), published for self-service use. The output is one import-ready CSV per return, in the format the business already used.",
    approachLabel: "What I Built",
    approachPoints: [
      "Jurisdiction selection: users pick a returns database, a content-details report (or regenerate it on the spot) and one or more countries. The app caches the reference tables and builds the list of supported returns.",
      "Return selection: users pick returns. The app unpacks them, attaches form IDs and builds the list of return line codes.",
      "Test-data generation: creates one synthetic transaction for every line code and tax code combination, with the correct rate lookup (falling back to the standard rate), exempt and zero-rated handling, randomized basis amounts with tax calculated to the cent, purchase vs. sales and goods vs. services logic, paired cross-border sister transactions, usage categories parsed from free-text content, and customer/vendor partner data and recoverability (random or fixed).",
      "Iterated with the business: four rounds of updates between late 2025 and mid-2026 added an interactive interface, country and return filters, editable customer and vendor data, line-code selection, recoverability options and on-demand report regeneration.",
    ],
    impact: "",
    impactPoints: [
      "Five countries\u2019 returns imported without errors: T\u00FCrkiye, Latvia, France, Hungary and Japan",
      "Turned an expert-dependent process into a self-service app. Any user can choose a country and return and generate test data without waiting on one person",
      "Found and documented a data gap: some countries, including India, are missing from the source content-details data. A fallback design is under way",
      "Targets a process estimated at ~600 hours a year",
    ],
    update: {
      title: "What\u2019s Next: AI-Assisted Rebuild (December 2026)",
      points: [
        "The prototype proved the concept but is hard to maintain: about 900 tools, hard-coded values and dependence on shared servers. I wrote a full project history and a rebuild plan for a Python application, with every hard-coded value made configurable, reproducible runs using a random seed, and acceptance tests based on the five countries already proven.",
        "I also wrote a complete Claude Code brief covering the data sources, an 88-column output layout, every transformation rule taken from the Alteryx logic, known defects and open questions. Claude Code is told to read the original workflows first and flag anywhere they differ from the brief.",
      ],
      seeAlso: { label: "India HSN Taxability Matrix", href: "#india-hsn-taxability-matrix" },
    },
    stack: ["Alteryx Analytic Apps", "VAT Returns", "Test Data Generation", "Python", "Claude Code"],
    category: "International Compliance \u00b7 Alteryx Apps \u00b7 AI-Assisted Rebuild",
    caseStudyUrl: "/case-study/international-vat-test-data",
  },

  {
    title: "India HSN Taxability Matrix",
    emoji: "\uD83D\uDDC2\uFE0F",
    anchorId: "india-hsn-taxability-matrix",
    summary:
      "India\u2019s tax content grew fast as new HSN product categories were added. I built an Alteryx workflow that joins every India GST rule to the full HSN hierarchy and produces one IGST/CGST taxability matrix. It shows each category\u2019s rate, the conditions attached to it, and whether that rate is set directly or inherited.",
    problem:
      "India classifies goods for GST using a four-level HSN hierarchy: chapter, heading, sub-heading and India-specific tariff item. In 2026 the VAT research team added a large amount of new India HSN content, but there was no single view of how it fit together. Rates are often inherited from a parent level, the same code can carry several condition-based rates, IGST and CGST each need their own view, and rules sit across standard, lease and telecom content. Other countries already had a taxability matrix. India didn\u2019t.",
    approach: "An Alteryx workflow with 400+ tools, organized into documented sections:",
    approachLabel: "What I Built",
    approachPoints: [
      "Brought all the sources together: India GST rules from standard, lease and telecom content, the official HSN/SAC master lists, the internal category tree and the active HSN categories that have rules.",
      "Rebuilt the HSN hierarchy from the codes themselves, labelling each code\u2019s level by its length and deriving its parent at every level.",
      "Translated rule results into plain language (Taxable / Non-taxable / Exempt) with a readable \u201Crate combo\u201D for each rule.",
      "Resolved inheritance level by level, keyed on HSN code and qualifying condition, labelling filled-in results as \u201CInherited.\u201D",
      "Standardized qualifying conditions so matching rows line up.",
      "Flagged coverage gaps at each level of the hierarchy.",
      "Produced one matrix per tax (IGST and CGST), searchable by category ID, category range or HSN code.",
      "Documented the workflow in place so content teams can rerun it after each content update.",
    ],
    impact: "",
    impactPoints: [
      "One reference view of India IGST and CGST taxability across the full HSN hierarchy, so researchers no longer trace categories one by one",
      "Inherited rates are visible: every result is labelled as set directly or inherited",
      "Repeatable after each content update",
      "Covers all HSN codes and all Vertex item categories for India",
      "A new capability: a matrix that didn\u2019t exist for India before",
      "Positions the team for the move to HSN+, the next generation of India product classification",
    ],
    stack: ["Alteryx", "India GST (IGST/CGST)", "HSN Codes", "Category Hierarchies", "Data Engineering"],
    category: "International Tax \u00b7 Alteryx Automation \u00b7 Content Validation",
    caseStudyUrl: "/case-study/india-hsn-taxability-matrix",
  },

  {
    title: "Alabama Category Reconciliation Automation",
    emoji: "⚡",
    problem:
      "Reconciling Alabama's Farm and Manufacturing tax categories against state-provided rate sheets required manually reviewing 700+ jurisdictions — a process that took 20 hours per cycle to identify issues and was error-prone at scale.",
    approach:
      "Built Alteryx workflows that ingest Vertex's All Rules Report and Alabama's state rate sheet, programmatically compare rates across every jurisdiction, and output categorized exception reports — Missing Jurisdictions, Incorrect Rates, and Conditional Jurisdictions — ready for analyst review.",
    impact:
      "Reduced reconciliation time from 20 hours a month to under 1 minute a month. Scaled across multiple phases of Alabama Manufacturing and Farming cleanup covering 800+ rules and dozens of categories. Improved accuracy and gave analysts confidence in rate integrity before customer-facing releases.",
    stack: ["Alteryx Designer", "Web Scraping", "Excel/CSV I/O", "Tax Rate Analysis"],
    category: "Process Automation · Tax Reconciliation · Data Engineering",
    pdfUrl: "/Case_Study_Alabama_Category_Reconciliation.pdf",
    caseStudyUrl: "/case-study/alabama-reconciliation",
  },

  {
    title: "Power BI Dashboards for Tax Research Leadership",
    emoji: "\uD83D\uDCCA",
    problem:
      "Leadership lacked consolidated visibility into automation adoption, workflow health, productivity gains, and modernization progress.",
    approach:
      "Designed and maintained Power BI dashboards providing operational and executive-level visibility. Tracked automation coverage, productivity improvements, and portfolio progress. Includes the Executive Summary Scorecard tracking delivery metrics, financial impact, and ROI.",
    impact:
      "Improved prioritization and decision-making. Established shared, data-driven understanding. Created transparency across tools, projects, and teams.",
    stack: ["Power BI", "Power Query", "Alteryx", "SharePoint"],
    category: "BI \u00b7 Executive Reporting",
  },

  {
    title: "Copilot & AI Agent Enablement",
    emoji: "\uD83E\uDDE0",
    problem:
      "Tax Research teams spent excessive time on repetitive document searching and jurisdictional lookups across 60+ documents.",
    approach:
      "Developed an AI agent consolidating jurisdictional contact information into a single queryable experience, used for authority lookup and legislative change monitoring. Set a traceability standard that ties every AI-assisted conclusion to its primary source, and advocated for human-in-the-loop design for accuracy and governance.",
    impact:
      "Significantly reduced time on repetitive research. Improved consistency and accessibility of institutional knowledge. Made every AI-assisted answer traceable back to its primary source. Accelerated AI adoption across Tax Research teams.",
    stack: ["Copilot Studio", "Power Automate", "SharePoint", "Microsoft 365"],
    category: "AI Agents \u00b7 Knowledge Management",
  },
  
  {
    title: "$330K Tax Reversal Automation",
    emoji: "\uD83D\uDCB0",
    problem:
      "DLL had accumulated $330,000+ in incorrect tax assessments due to systematic posting errors. Manual review and reversal were time-intensive, error-prone, and not scalable, creating ongoing financial leakage and audit risk.",
    approach:
      "Designed and led an automated tax reversal solution using Vertex O Series Batch Client Interface. Programmatically identified invalid tax entries across historical transactions. Executed bulk reversals with validation controls to ensure accuracy and auditability.",
    impact:
      "Recovered $330,000+ in erroneous tax charges. Reduced manual intervention and cycle time for tax corrections. Influenced future tax automation initiatives leveraging Vertex Batch Client Interface (BCI) and Alteryx. Demonstrated the strategic value of tax automation to leadership and stakeholders.",
    stack: ["Vertex O Series", "Batch Client Interface", "Tax Automation"],
    category: "Tax Automation · Financial Recovery · Process Engineering",
    pdfUrl: "/Case_Study_330K_Tax_Reversal.pdf",
    caseStudyUrl: "/case-study/330k-tax-reversal",
  },
];

// ─── Recent Work (May–Dec 2026) ───
export interface RecentWorkItem {
  title: string;
  description: string;
  tag: string;
}

export const RECENT_WORK: RecentWorkItem[] = [
  {
    title: "Telecom Tax Automation",
    description:
      "Planning an automation for telecom-specific tax types and hold rules with a cross-functional team",
    tag: "Automation",
  },
  {
    title: "Executive Automation Scorecard (refresh)",
    description:
      "A leaner, SharePoint-sourced version of the executive scorecard tracking automation projects and time saved",
    tag: "Power BI",
  },
  {
    title: "Rule ID Mapping Report",
    description: "A Power BI report that maps legacy rule IDs to standard rule IDs",
    tag: "Power BI",
  },
  {
    title: "Compliance Checklist Automation",
    description:
      "Replacing manual follow-ups and monthly screenshot reports for a recurring compliance checklist with an automated process",
    tag: "Process Automation",
  },
  {
    title: "Time-Savings Metrics Design",
    description:
      "Documented how automation time savings are captured in the team\u2019s work tracking for dashboard reporting",
    tag: "Measurement",
  },
  {
    title: "AI Platform Evaluation",
    description:
      "Gave candid stakeholder feedback to leadership on an AI regulatory-intelligence platform\u2019s readiness for exemption certificate workflows",
    tag: "AI \u00b7 Governance",
  },
  {
    title: "Returns Reconciliation Assistant",
    description:
      "A tool that proves a tax return agrees with its transactions, and flags where the transactions themselves are wrong",
    tag: "Python \u00b7 Automation",
  },
];

// ─── Quick AI Win (compact case study at the top of Recent Work) ───
export interface QuickWin {
  badge: string;
  title: string;
  kicker: string;
  tags: string[];
  summary: string;
  sections: { heading: string; points: string[] }[];
  whyItMatters: string;
  skills: string[];
}

export const QUICK_WIN: QuickWin = {
  badge: "Quick AI Win",
  title: "All Rules Report Reducer: Point, Click, Extract",
  kicker: "AI-Assisted Development \u00b7 Self-Service Data \u00b7 Safe Production Access",
  tags: ["Claude Code", "Python", "SQL", "Web App", "Excel Export", "Read-Only Access"],
  summary:
    "Getting every tax rule for a set of jurisdictions out of the tax-rules database took three chained manual apps. With Claude Code, I first cut that to two simple steps an AI agent could call. I then turned it into a self-service web tool: pick a country and jurisdictions, review the exact SQL, and download Excel.",
  sections: [
    {
      heading: "The Problem",
      points: [
        "The \u201CAll Rules Report\u201D extract took three chained manual apps: pick a state, pick local jurisdictions, run the extract. It was slow and error-prone.",
        "It built a large intermediate table of about 20,000 jurisdiction labels just to fill a selection list.",
        "It depended on hand-off files and hard-coded network paths.",
        "An AI agent couldn\u2019t call it.",
      ],
    },
    {
      heading: "What I Built (with Claude Code)",
      points: [
        "Simplified the process: three chained steps became two simple, non-interactive steps. One looks up jurisdictions for the chosen states. The other writes every tax rule for those jurisdictions to Excel. The large intermediate table, the hand-off files, the chaining and the hard-coded paths are all gone. Database access uses fixed, read-only SQL, so user input never reaches the database. Both steps can be called by an AI agent.",
        "Changed direction when the user\u2019s needs became clear: the user wanted simple self-service, not an agent-driven workflow. So I built a web app. Pick a country, then states or provinces (US and Canada first), then download the tax rules as Excel. It shows the exact SQL before anything runs and lets the user download it, uses a saved jurisdiction list so the database is only queried to extract rules or check for new jurisdictions, matches the look and dark mode of an existing internal tool, and runs only on the user\u2019s own machine, not exposed to the network.",
        "Packaged it for teammates: a one-step setup that needs no admin rights, shared on a team drive. Along the way I fixed problems that only appeared on other people\u2019s PCs, such as a first-run prompt that made the tool hang and a database encryption requirement.",
      ],
    },
    {
      heading: "Safeguards for a Production System",
      points: [
        "Read-only access through one shared service account",
        "Nothing runs without the user\u2019s approval, and the SQL is always shown first",
        "No credentials stored in files",
      ],
    },
    {
      heading: "Results & Status",
      points: [
        "One self-service step replaces a multi-step manual process",
        "A repeatable, auditable way to get jurisdiction-level tax rules into Excel",
        "Passes its automated logic and interface tests; live rollout is in final testing",
      ],
    },
  ],
  whyItMatters:
    "A small project with a pattern worth repeating. AI-assisted development turned a fragile legacy workflow into a safe, transparent self-service tool, and the design changed course as soon as the real user need was clear.",
  skills: [
    "Claude Code",
    "AI-Assisted Development",
    "Python",
    "SQL",
    "Web App Design",
    "Secure Data Access",
    "Process Simplification",
    "User-Centered Design",
  ],
};

// ─── Leadership callout ("Leading at Every Scale") ───
export const LEADERSHIP = {
  title: "Leadership & Strategy",
  body: "I\u2019ve led three different teams over my career, each at a different stage of how Tax Research works. Between those roles I lead temporary project teams: people from Tax, Product, Engineering and Finance brought together to ship one automation or content change, then sent back to their home teams. Along the way I\u2019ve mentored 20+ analysts and researchers, some of whom now manage teams of their own.",
  points: [
    "Built and run the executive automation scorecard leadership uses to track automation projects, time saved and ROI[, and to prioritize [N] initiatives]",
    "Defined how automation time savings are captured in the team\u2019s work tracking, so the scorecard reports real numbers rather than estimates",
    "Set the AI traceability standard for tax research: every AI-assisted conclusion ties back to its primary source, with a human in the loop[, adopted by [teams]]",
    "Shaped how leadership measures research content quality (CQI): argued for weighting rules by impact and warned against measures that reward the wrong behavior",
    "Gave leadership a candid readiness assessment of an AI regulatory-intelligence platform for exemption certificate workflows[, which led to [decision]]",
    "Co-wrote the team\u2019s executive summary on where Alteryx fits as AI tools mature, and planned the move of key Alteryx prototypes to maintainable Python",
  ],
  stats: [
    { value: "3", label: "teams led" },
    { value: "5\u20136", label: "people per team" },
    { value: "20+", label: "mentored" },
  ],
};

// ─── Toolkit (v2: Python 3, SQL 3, Power Query 3, +Qlik, +Tableau) ───
export interface Tool {
  name: string;
  proficiency: number;
  context: string;
}

export interface ToolCategory {
  label: string;
  emoji: string;
  tools: Tool[];
}

export const TOOLKIT: ToolCategory[] = [
  {
    label: "Automation & Data Engineering",
    emoji: "\u2699\uFE0F",
    tools: [
      {
        name: "Alteryx Designer",
        proficiency: 5,
        context: "Primary workflow engine \u2014 XML automation, reconciliations, data provisioning",
      },
      {
        name: "Python",
        proficiency: 3,
        context: "Web scraping, data extraction, Copilot-assisted scripting",
      },
      {
        name: "SQL",
        proficiency: 3,
        context: "Data querying, transformation, validation",
      },
      {
        name: "Power Automate",
        proficiency: 4,
        context: "Data ingestion workflows, notifications, SharePoint integration",
      },
      {
        name: "REST APIs",
        proficiency: 3,
        context: "Connecting automations to web services and moving data between systems",
      },
    ],
  },
  {
    label: "BI & Reporting",
    emoji: "\uD83D\uDCCA",
    tools: [
      {
        name: "Power BI",
        proficiency: 5,
        context: "Executive dashboards, automation scorecards, jurisdiction tracking",
      },
      {
        name: "Power Query",
        proficiency: 3,
        context: "Data transformation layer within Power BI",
      },
      {
        name: "Qlik",
        proficiency: 3,
        context: "Data visualization and interactive analytics",
      },
      {
        name: "Tableau",
        proficiency: 3,
        context: "Visual analytics and dashboard design",
      },
    ],
  },
  {
    label: "AI & Enablement",
    emoji: "\uD83E\uDD16",
    tools: [
      {
        name: "Microsoft Copilot",
        proficiency: 4,
        context: "Daily productivity, code assistance, research",
      },
      {
        name: "Copilot Studio",
        proficiency: 4,
        context: "Agent design \u2014 jurisdictional lookup, research archive",
      },
      {
        name: "Claude & Claude Code",
        proficiency: 4,
        context:
          "AI-assisted analysis, coding, agent workflows and rebuilding legacy automations as maintainable code",
      },
    ],
  },
  {
    label: "Collaboration & Project Management",
    emoji: "\uD83E\uDD1D",
    tools: [
      {
        name: "Jira",
        proficiency: 5,
        context: "Agile Coach, sprint management, intake tracking",
      },
      {
        name: "SharePoint",
        proficiency: 4,
        context: "Document management, data source",
      },
      {
        name: "Microsoft 365",
        proficiency: 5,
        context: "Full suite integration",
      },
    ],
  },
];

// ─── Certifications ───
export interface Certification {
  name: string;
  issuer: string;
  year?: string;
}

export const CERTIFICATIONS: Certification[] = [
  { name: "Project Management Professional (PMP)", issuer: "PMI", year: "2022" },
  { name: "Lean Six Sigma Black Belt", issuer: "\u2014", year: "2023" },
  {
    name: "Claude Certified Associate \u2013 Foundations",
    issuer: "Anthropic",
    year: "Valid Oct 2026 \u2013 Oct 2027",
  },
  { name: "Alteryx Designer Advanced Certification", issuer: "Alteryx", year: "2020" },
  {
    name: "Vertex Certified Indirect Tax O Series 9.x Functional Implementer",
    issuer: "Vertex",
  },
  {
    name: "Machine Learning with Python: Foundations",
    issuer: "LinkedIn Learning",
  },
  { name: "Becoming an Agile Coach", issuer: "\u2014" },
  {
    name: "Corporate Control & Financial Management Certificate",
    issuer: "\u2014",
  },
];

// ─── Education ───
export interface Education {
  degree: string;
  institution: string;
  year: string;
  detail?: string;
}

export const EDUCATION: Education[] = [
  {
    degree: "Master\u2019s in Data Science",
    institution: "Eastern University, St. David\u2019s, PA",
    year: "2022",
  },
  {
    degree: "Certificate in Sustainability Leadership",
    institution: "Thomas Jefferson University, Philadelphia",
    year: "2020",
  },
  {
    degree: "B.S. in Accounting",
    institution: "Penn State University, University Park",
    year: "2014",
    detail: "Minor in Information Science & Technology",
  },
];

// ─── Beyond Work (v2: no Languages, +Tang Soo Do, +Reading, +RPG, +Natural Building) ───
export interface BeyondItem {
  emoji: string;
  title: string;
  body: string;
}

export const BEYOND_WORK: BeyondItem[] = [
  {
    emoji: "\uD83D\uDC68\u200D\uD83D\uDC66\u200D\uD83D\uDC66",
    title: "Father First",
    body: "\u201CProud Father First\u201D \u2014 that\u2019s the first line on my LinkedIn, and it\u2019s intentional. I have three boys under six, and everything I build, every skill I develop, every late night learning a new tool \u2014 it\u2019s for them. The discipline I bring to my work comes from the same place as the patience I bring to raising three young boys who never stop moving.",
  },
  {
    emoji: "\uD83C\uDF75",
    title: "The Tea Practice",
    body: "In college, I didn\u2019t just drink tea \u2014 I ran the tea house. As Director of Tea House Operations at Penn State\u2019s Gong Fu Cha Club, I redesigned their accounting system, tracked inventory, and grew the community. Gong Fu Cha taught me that the best results come from patience, precision, and paying attention to what most people overlook. That lesson shows up in every workflow I build.",
  },
  {
    emoji: "\uD83C\uDF31",
    title: "Mentoring & Learning in Public",
    body: "I coached a Tax Solutions intern through building their first Power BI reports, rebuilding real taxability and product-categorization views from scratch. In 2026 I also attended Alteryx Inspire and co-wrote my team\u2019s executive summary on where Alteryx fits as AI tools mature, and I followed Microsoft Build, Snowflake and Alteryx release sessions along the way.",
  },
  {
    emoji: "\u267B\uFE0F",
    title: "Sustainability & Natural Building",
    body: "I earned a Certificate in Sustainability Leadership from Thomas Jefferson University because I believe the systems we build should serve the long term \u2014 not just the next quarter. I\u2019m also drawn to natural building \u2014 earthen construction, cob, timber frame \u2014 the idea that you can build something lasting and beautiful with what the earth provides. Sustainability isn\u2019t just environmental for me; it\u2019s about building processes, homes, teams, and tools that endure.",
  },
  {
    emoji: "\uD83C\uDF3B",
    title: "The Garden",
    body: "When I\u2019m not at a keyboard, I\u2019m probably in the garden. There\u2019s something about working with your hands, watching something grow from nothing, that resets the mind. It\u2019s the same satisfaction as watching a dashboard populate with clean data for the first time.",
  },
  {
    emoji: "\uD83D\uDCD6",
    title: "The Reader",
    body: "I\u2019m always working through a book. Right now it\u2019s the Dungeon Crawler Carl series \u2014 a wild ride through a sci-fi litRPG apocalypse that somehow makes you think about systems, strategy, and survival. I gravitate toward stories that blend world-building with problem-solving, which probably says a lot about how I approach my day job.",
  },
  {
    emoji: "\uD83C\uDFAE",
    title: "The RPG Mindset",
    body: "I love RPG video games \u2014 the progression systems, the skill trees, the sense of building something over time. That mindset bleeds into how I work. I gamify my learning, track my progress like XP, and treat every new tool or certification like a skill unlock. It keeps things fun and keeps me moving forward.",
  },
  {
    emoji: "\uD83E\uDD4B",
    title: "Movement & Game Day",
    body: "I\u2019m an active Tang Soo Do practitioner \u2014 it keeps me sharp, helps me age gracefully, and gives me something to share with my boys as they grow. Beyond the dojang, you\u2019ll find me locked into basketball and football. Competition and discipline go hand in hand \u2014 I even took 3rd place in a company-wide spring walking challenge this year.",
  },
];

// ─── Three Cups (Hero) — v2: updated Human subtitle ───
export const THREE_CUPS = [
  {
    emoji: "\uD83E\uDDD1\u200D\uD83D\uDCBC",
    title: "The Analyst",
    subtitle: "12+ years in indirect tax",
    detail:
      "From reversing $330K in erroneous tax to architecting AI-enabled compliance",
  },
  {
    emoji: "\uD83E\uDD16",
    title: "The Builder",
    subtitle: "Alteryx \u00b7 Python \u00b7 Power BI \u00b7 AI Agents",
    detail:
      "Turning legacy processes into governed, repeatable automation",
  },
  {
    emoji: "🧭",
    title: "The Researcher",
    subtitle: "Tax Law \u00b7 AI for Tax",
    detail: "10+ years of tax research, 4+ years of AI research",
  },
  {
    emoji: "\uD83C\uDF75",
    title: "The Human",
    subtitle: "Father of Three \u00b7 Tea Lover \u00b7 Gardener",
    detail: "\u201CPowered by loose leaf tea and curiosity\u201D",
  },   
] as const;
