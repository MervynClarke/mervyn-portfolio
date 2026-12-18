"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

const ease = [0.25, 0.1, 0.25, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

export interface CaseStudyData {
  tags: string[];
  /** Title is split so the last part can take the accent color, like the other case studies */
  titleLead: string;
  titleAccent: string;
  /** Optional italic line under the title */
  kicker?: string;
  period: string;
  overview: string;
  context?: { label: string; value: string }[];
  problem: string;
  /** Optional grid of levels or terms shown under the problem intro */
  problemLevels?: { label: string; detail: string }[];
  /** Optional short note under the levels grid */
  problemNote?: string;
  /** Optional lead-in line for problemPoints */
  problemPointsIntro?: string;
  problemPoints?: { title: string; text: string }[];
  problemClosing?: string;
  workLabel: string;
  /** Optional sentence above the work cards */
  workIntro?: string;
  /** Show step numbers on the work cards */
  numberedWork?: boolean;
  work: { title: string; text: string }[];
  tools: string[];
  /** Optional simple step-by-step flow diagram */
  flow?: { title: string; steps: string[] };
  validation?: { intro: string; points: string[] };
  results: (string | { lead: string; text: string })[];
  quote?: { text: string; source: string };
  /** Optional extra bullet sections, shown before (default) or after the results */
  sections?: {
    title: string;
    intro?: string;
    position?: "beforeResults" | "afterResults";
    points: (string | { lead: string; text: string; subpoints?: string[] })[];
  }[];
  /** Optional forward-looking section shown after the results */
  nextSteps?: { title: string; intro: string; points?: string[]; closing?: string };
  whyItMatters?: string;
  skills: string[];
}

const Divider = () => (
  <div className="my-12 border-t border-bamboo-light/50 dark:border-deep-forest/60" />
);

const h2Class =
  "font-display text-2xl font-semibold text-charcoal dark:text-ceramic-white";
const bodyClass =
  "text-base font-sans text-charcoal/80 dark:text-ceramic-white/70 leading-relaxed";
const sectionProps = {
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, margin: "-80px" },
  variants: staggerContainer,
};

function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 text-sm font-sans text-tea-amber dark:text-tea-amber-light
                 hover:text-clay-warm dark:hover:text-tea-amber transition-colors"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="15 18 9 12 15 6" />
      </svg>
      Back to Portfolio
    </Link>
  );
}

export default function CaseStudyLayout({ data }: { data: CaseStudyData }) {
  return (
    <main className="relative min-h-screen bg-ceramic-white dark:bg-dark-bg">
      {/* Background gradients */}
      <div
        className="fixed inset-0 -z-10 dark:hidden"
        style={{
          background:
            "radial-gradient(ellipse at 30% 20%, rgba(181,196,161,0.2) 0%, transparent 50%), " +
            "radial-gradient(ellipse at 70% 80%, rgba(196,136,58,0.08) 0%, transparent 50%), " +
            "linear-gradient(180deg, #FAF7F2 0%, #FAF7F2 100%)",
        }}
      />
      <div
        className="fixed inset-0 -z-10 hidden dark:block"
        style={{
          background:
            "radial-gradient(ellipse at 30% 20%, rgba(45,74,62,0.4) 0%, transparent 50%), " +
            "radial-gradient(ellipse at 70% 80%, rgba(196,136,58,0.1) 0%, transparent 50%), " +
            "linear-gradient(180deg, #1A2A23 0%, #1A2A23 100%)",
        }}
      />

      <div className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease }}
        >
          <BackLink />
        </motion.div>

        {/* ─── HERO ─── */}
        <motion.header
          className="mt-10 md:mt-14"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div variants={fadeUp} className="flex flex-wrap gap-2 mb-4">
            {data.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono px-3 py-1 rounded-full
                           bg-tea-amber/10 text-tea-amber dark:bg-tea-amber-light/10 dark:text-tea-amber-light"
              >
                {tag}
              </span>
            ))}
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-display text-4xl md:text-6xl font-bold text-charcoal dark:text-ceramic-white leading-tight"
          >
            {data.titleLead}
            <br />
            <span className="text-tea-amber dark:text-tea-amber-light">{data.titleAccent}</span>
          </motion.h1>

          {data.kicker && (
            <motion.p
              variants={fadeUp}
              className="mt-3 text-lg md:text-xl font-display italic text-clay-warm dark:text-bamboo-light"
            >
              {data.kicker}
            </motion.p>
          )}

          <motion.p
            variants={fadeUp}
            className="mt-3 text-base font-mono text-charcoal/50 dark:text-ceramic-white/40"
          >
            {data.period} &middot; Vertex Inc.
          </motion.p>
        </motion.header>

        <Divider />

        {/* ─── OVERVIEW ─── */}
        <motion.section {...sectionProps}>
          <motion.h2 variants={fadeUp} className={`${h2Class} mb-4`}>
            Executive Overview
          </motion.h2>
          <motion.p variants={fadeUp} className={bodyClass}>
            {data.overview}
          </motion.p>
        </motion.section>

        <Divider />

        {/* ─── CONTEXT ─── */}
        {data.context && (
        <motion.section {...sectionProps}>
          <motion.h2 variants={fadeUp} className={`${h2Class} mb-4`}>
            Context
          </motion.h2>
          <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.context.map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-2xl border border-bamboo-light/50 dark:border-deep-forest/60
                           bg-white/60 dark:bg-dark-card/60 backdrop-blur-sm"
              >
                <p className="text-xs font-mono uppercase tracking-wider text-tea-amber dark:text-tea-amber-light mb-1">
                  {item.label}
                </p>
                <p className="text-sm font-sans text-charcoal/80 dark:text-ceramic-white/70">
                  {item.value}
                </p>
              </div>
            ))}
          </motion.div>
        </motion.section>
        )}

        {data.context && <Divider />}

        {/* ─── PROBLEM ─── */}
        <motion.section {...sectionProps}>
          <motion.h2 variants={fadeUp} className={`${h2Class} mb-4`}>
            The Problem
          </motion.h2>
          <motion.p variants={fadeUp} className={bodyClass}>
            {data.problem}
          </motion.p>

          {data.problemLevels && (
            <motion.div
              variants={fadeUp}
              className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3"
            >
              {data.problemLevels.map((level, i) => (
                <div
                  key={level.label}
                  className="p-4 rounded-2xl border border-bamboo-light/50 dark:border-deep-forest/60
                             bg-white/60 dark:bg-dark-card/60 backdrop-blur-sm text-center"
                >
                  <p className="text-xs font-mono uppercase tracking-wider text-charcoal/40 dark:text-ceramic-white/30">
                    Level {i + 1}
                  </p>
                  <p className="mt-1 font-sans text-sm font-bold text-charcoal dark:text-ceramic-white">
                    {level.label}
                  </p>
                  <p className="mt-1 font-display text-lg text-tea-amber dark:text-tea-amber-light">
                    {level.detail}
                  </p>
                </div>
              ))}
            </motion.div>
          )}

          {data.problemNote && (
            <motion.p
              variants={fadeUp}
              className="mt-4 text-sm font-sans italic text-charcoal/60 dark:text-ceramic-white/50"
            >
              {data.problemNote}
            </motion.p>
          )}

          {data.problemPointsIntro && (
            <motion.p variants={fadeUp} className={`mt-6 ${bodyClass}`}>
              {data.problemPointsIntro}
            </motion.p>
          )}

          {data.problemPoints && (
            <ul className="mt-4 space-y-3">
              {data.problemPoints.map((point) => (
                <motion.li key={point.title} variants={fadeUp} className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 rounded-full bg-tea-amber dark:bg-tea-amber-light shrink-0" />
                  <span className={bodyClass}>
                    <span className="font-semibold text-charcoal dark:text-ceramic-white">
                      {point.title}
                    </span>{" "}
                    {point.text}
                  </span>
                </motion.li>
              ))}
            </ul>
          )}

          {data.problemClosing && (
            <motion.p variants={fadeUp} className={`mt-6 ${bodyClass}`}>
              {data.problemClosing}
            </motion.p>
          )}
        </motion.section>

        <Divider />

        {/* ─── WORK ─── */}
        <motion.section {...sectionProps}>
          <motion.h2 variants={fadeUp} className={`${h2Class} mb-6`}>
            {data.workLabel}
          </motion.h2>
          {data.workIntro && (
            <motion.p variants={fadeUp} className={`mb-6 ${bodyClass}`}>
              {data.workIntro}
            </motion.p>
          )}
          <div className="grid grid-cols-1 gap-4">
            {data.work.map((item, i) => (
              <motion.div
                key={item.title}
                variants={fadeUp}
                className="p-5 rounded-2xl border border-bamboo-light/50 dark:border-deep-forest/60
                           bg-white/60 dark:bg-dark-card/60 backdrop-blur-sm"
              >
                <h3 className="font-sans text-base font-bold text-charcoal dark:text-ceramic-white">
                  {data.numberedWork && (
                    <span className="mr-2 font-mono text-tea-amber dark:text-tea-amber-light">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  )}
                  {item.title}
                </h3>
                <p className="mt-2 text-sm font-sans text-charcoal/80 dark:text-ceramic-white/70 leading-relaxed">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div variants={fadeUp} className="mt-8">
            <h3 className="text-sm font-mono uppercase tracking-widest text-charcoal/40 dark:text-ceramic-white/30 mb-3">
              Tools &amp; Technologies
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.tools.map((tool) => (
                <span
                  key={tool}
                  className="text-xs font-mono px-3 py-1.5 rounded-full
                             border border-bamboo-light/60 dark:border-deep-forest/60
                             text-charcoal/70 dark:text-ceramic-white/60
                             bg-white/40 dark:bg-dark-card/40"
                >
                  {tool}
                </span>
              ))}
            </div>
          </motion.div>
        </motion.section>

        <Divider />

        {/* ─── FLOW DIAGRAM ─── */}
        {data.flow && (
          <>
            <motion.section {...sectionProps}>
              <motion.h2 variants={fadeUp} className={`${h2Class} mb-6`}>
                {data.flow.title}
              </motion.h2>
              <motion.div
                variants={fadeUp}
                role="list"
                className="flex flex-col md:flex-row md:items-stretch gap-3"
              >
                {data.flow.steps.map((step, i) => (
                  <Fragment key={i}>
                    <div
                      role="listitem"
                      className="md:flex-1 p-4 rounded-2xl border border-tea-amber/40 dark:border-tea-amber-light/30
                                 bg-white/60 dark:bg-dark-card/60 backdrop-blur-sm"
                    >
                      <p className="text-xs font-mono text-tea-amber dark:text-tea-amber-light">
                        Step {i + 1}
                      </p>
                      <p className="mt-1 text-sm font-sans text-charcoal/85 dark:text-ceramic-white/75 leading-snug">
                        {step}
                      </p>
                    </div>
                    {i < data.flow!.steps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="self-center text-tea-amber dark:text-tea-amber-light text-xl rotate-90 md:rotate-0"
                      >
                        &rarr;
                      </span>
                    )}
                  </Fragment>
                ))}
              </motion.div>
            </motion.section>

            <Divider />
          </>
        )}

        {/* ─── VALIDATION ─── */}
        {data.validation && (
          <>
            <motion.section {...sectionProps}>
              <motion.h2 variants={fadeUp} className={`${h2Class} mb-4`}>
                How I Validated It
              </motion.h2>
              <motion.p variants={fadeUp} className={`mb-4 ${bodyClass}`}>
                {data.validation.intro}
              </motion.p>
              <ul className="space-y-3">
                {data.validation.points.map((point, i) => (
                  <motion.li key={i} variants={fadeUp} className="flex items-start gap-3">
                    <span className="mt-2 h-2 w-2 rounded-full bg-tea-amber dark:bg-tea-amber-light shrink-0" />
                    <span className={bodyClass}>{point}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.section>

            <Divider />
          </>
        )}

        {/* ─── EXTRA SECTIONS (before results) ─── */}
        {data.sections
          ?.filter((sec) => (sec.position ?? "beforeResults") === "beforeResults")
          .map((sec) => (
            <Fragment key={sec.title}>
              <motion.section {...sectionProps}>
                <motion.h2 variants={fadeUp} className={`${h2Class} mb-4`}>
                  {sec.title}
                </motion.h2>
                {sec.intro && (
                  <motion.p variants={fadeUp} className={`mb-4 ${bodyClass}`}>
                    {sec.intro}
                  </motion.p>
                )}
                <ul className="space-y-3">
                  {sec.points.map((point, i) => (
                    <motion.li key={i} variants={fadeUp} className="flex items-start gap-3">
                      <span className="mt-2 h-2 w-2 rounded-full bg-tea-amber dark:bg-tea-amber-light shrink-0" />
                      <span className={bodyClass}>
                        {typeof point === "string" ? (
                          point
                        ) : (
                          <>
                            <span className="font-semibold text-charcoal dark:text-ceramic-white">
                              {point.lead}
                            </span>{" "}
                            {point.text}
                            {point.subpoints && (
                              <ul className="mt-2 ml-4 list-disc space-y-1">
                                {point.subpoints.map((sp, j) => (
                                  <li key={j}>{sp}</li>
                                ))}
                              </ul>
                            )}
                          </>
                        )}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </motion.section>

              <Divider />
            </Fragment>
          ))}

        {/* ─── RESULTS ─── */}
        <motion.section {...sectionProps}>
          <motion.h2 variants={fadeUp} className={`${h2Class} mb-6`}>
            Results
          </motion.h2>
          <ul className="space-y-3">
            {data.results.map((item, i) => (
              <motion.li key={i} variants={fadeUp} className="flex items-start gap-3">
                <span className="mt-0.5 text-tea-amber dark:text-tea-amber-light text-lg">✓</span>
                <span className={bodyClass}>
                  {typeof item === "string" ? (
                    item
                  ) : (
                    <>
                      <span className="font-semibold text-charcoal dark:text-ceramic-white">
                        {item.lead}
                      </span>{" "}
                      {item.text}
                    </>
                  )}
                </span>
              </motion.li>
            ))}
          </ul>

          {data.quote && (
            <motion.blockquote
              variants={fadeUp}
              className="mt-10 pl-6 border-l-2 border-tea-amber dark:border-tea-amber-light"
            >
              <p className="font-display text-xl md:text-2xl italic text-clay-warm dark:text-bamboo-light leading-relaxed">
                &ldquo;{data.quote.text}&rdquo;
              </p>
              <footer className="mt-3 text-sm font-mono text-charcoal/50 dark:text-ceramic-white/40">
                &mdash; {data.quote.source}
              </footer>
            </motion.blockquote>
          )}
        </motion.section>

        <Divider />

        {/* ─── EXTRA SECTIONS (after results) ─── */}
        {data.sections
          ?.filter((sec) => (sec.position ?? "beforeResults") === "afterResults")
          .map((sec) => (
            <Fragment key={sec.title}>
              <motion.section {...sectionProps}>
                <motion.h2 variants={fadeUp} className={`${h2Class} mb-4`}>
                  {sec.title}
                </motion.h2>
                {sec.intro && (
                  <motion.p variants={fadeUp} className={`mb-4 ${bodyClass}`}>
                    {sec.intro}
                  </motion.p>
                )}
                <ul className="space-y-3">
                  {sec.points.map((point, i) => (
                    <motion.li key={i} variants={fadeUp} className="flex items-start gap-3">
                      <span className="mt-2 h-2 w-2 rounded-full bg-tea-amber dark:bg-tea-amber-light shrink-0" />
                      <span className={bodyClass}>
                        {typeof point === "string" ? (
                          point
                        ) : (
                          <>
                            <span className="font-semibold text-charcoal dark:text-ceramic-white">
                              {point.lead}
                            </span>{" "}
                            {point.text}
                            {point.subpoints && (
                              <ul className="mt-2 ml-4 list-disc space-y-1">
                                {point.subpoints.map((sp, j) => (
                                  <li key={j}>{sp}</li>
                                ))}
                              </ul>
                            )}
                          </>
                        )}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </motion.section>

              <Divider />
            </Fragment>
          ))}

        {/* ─── WHAT'S NEXT ─── */}
        {data.nextSteps && (
          <>
            <motion.section {...sectionProps}>
              <motion.h2 variants={fadeUp} className={`${h2Class} mb-4`}>
                {data.nextSteps.title}
              </motion.h2>
              <motion.p variants={fadeUp} className={bodyClass}>
                {data.nextSteps.intro}
              </motion.p>
              {data.nextSteps.points && (
                <ul className="mt-4 space-y-3">
                  {data.nextSteps.points.map((point, i) => (
                    <motion.li key={i} variants={fadeUp} className="flex items-start gap-3">
                      <span className="mt-2 h-2 w-2 rounded-full bg-tea-amber dark:bg-tea-amber-light shrink-0" />
                      <span className={bodyClass}>{point}</span>
                    </motion.li>
                  ))}
                </ul>
              )}
              {data.nextSteps.closing && (
                <motion.p variants={fadeUp} className={`${bodyClass} mt-4`}>
                  {data.nextSteps.closing}
                </motion.p>
              )}
            </motion.section>

            <Divider />
          </>
        )}

        {/* ─── WHY THIS MATTERS ─── */}
        {data.whyItMatters && (
          <>
            <motion.section {...sectionProps}>
              <motion.h2 variants={fadeUp} className={`${h2Class} mb-4`}>
                Why This Matters
              </motion.h2>
              <motion.p variants={fadeUp} className={bodyClass}>
                {data.whyItMatters}
              </motion.p>
            </motion.section>

            <Divider />
          </>
        )}

        {/* ─── TRANSFERABLE SKILLS ─── */}
        <motion.section {...sectionProps}>
          <motion.h2 variants={fadeUp} className={`${h2Class} mb-4`}>
            Transferable Skills
          </motion.h2>
          <motion.div variants={fadeUp} className="flex flex-wrap gap-2">
            {data.skills.map((skill) => (
              <span
                key={skill}
                className="text-sm font-sans px-4 py-2 rounded-full
                           bg-sage-soft/30 dark:bg-deep-forest/40
                           text-charcoal/80 dark:text-ceramic-white/70
                           border border-sage-soft/50 dark:border-deep-forest/60"
              >
                {skill}
              </span>
            ))}
          </motion.div>
        </motion.section>

        <Divider />

        {/* ─── FOOTER ─── */}
        <motion.footer
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="text-center space-y-6"
        >
          <p className="text-xs font-sans italic text-charcoal/40 dark:text-ceramic-white/30">
            All examples are anonymized or synthetic. No proprietary data is disclosed.
          </p>
          <BackLink />
        </motion.footer>
      </div>
    </main>
  );
}
