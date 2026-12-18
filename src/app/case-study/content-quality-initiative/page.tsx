import type { Metadata } from "next";
import CaseStudyLayout, { type CaseStudyData } from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Content Quality Initiative — Mervyn Clarke Jr.",
  description:
    "Case study: supplying the data and measurement guidance for an initiative to measure the quality and value of tax research content.",
};

const DATA: CaseStudyData = {
  tags: ["Data Analysis", "Measurement Strategy", "Content Governance"],
  titleLead: "Content Quality",
  titleAccent: "Initiative",
  period: "2026",
  overview:
    "Leadership asked how to measure the quality and value of tax research content. I supplied the data the initiative needed and advised on which measures would reflect real customer value without rewarding the wrong behavior.",
  context: [
    { label: "Environment", value: "Tax Research content governance" },
    { label: "Role", value: "Principal Advisor, Tax Research" },
    { label: "Scope", value: "Data pulls, measurement design, and stakeholder guidance" },
  ],
  problem:
    "Leadership wanted a way to measure the quality and value of tax research content. The hard part was choosing measures that reflect real customer value without pushing teams toward the wrong behavior.",
  workLabel: "What I Did",
  work: [
    {
      title: "Rapid data pulls",
      text: "Used product knowledge and technical skills to pull large volumes of content data quickly so the initiative had real numbers to work from.",
    },
    {
      title: "Measurement design guidance",
      text: "Argued for weighting taxability rules by impact. One rule can drive several tax determinations or govern many child categories, so counting rules alone is misleading.",
    },
    {
      title: "Guarding against metric gaming",
      text: "Warned that rewarding high volumes of “simple rules” would push teams back to duplicate rules for each transaction type. I recommended choosing measures carefully, bringing in the right stakeholders, and defining the behaviors we expect up front.",
    },
  ],
  tools: ["Data Analysis", "Measurement Strategy", "Content Governance"],
  results: [
    "Received peer recognition through the company’s recognition program for “awesome work on the CQI project,” specifically for using strong technical skills and product knowledge to pull large amounts of data quickly",
  ],
  quote: {
    text: "Utilized strong technical skills and product knowledge to pull large amounts of data quickly.",
    source: "Peer recognition, 2026",
  },
  whyItMatters:
    "A metric shapes the work it measures. Getting the measures right before anything is counted keeps teams focused on content that helps customers, instead of content that scores well.",
  skills: [
    "Measurement & KPI Design",
    "Large-Scale Data Extraction",
    "Stakeholder Alignment",
    "Content Governance",
  ],
};

export default function CaseStudyContentQualityInitiative() {
  return <CaseStudyLayout data={DATA} />;
}
