"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "@/hooks/useInView";
import SectionHeading from "./SectionHeading";
import { RECENT_WORK, QUICK_WIN } from "@/lib/data";

const ease = [0.25, 0.1, 0.25, 1];

function QuickWinCard({ isInView }: { isInView: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      className="mt-12 p-6 md:p-8 rounded-2xl border-2 border-tea-amber/30 dark:border-tea-amber-light/25
                 bg-white dark:bg-dark-card
                 hover:shadow-lg hover:shadow-tea-amber/10 transition-shadow duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, ease }}
    >
      <span
        className="inline-block text-xs font-mono font-semibold uppercase tracking-wider px-3 py-1 rounded-full
                   bg-tea-amber text-white dark:bg-tea-amber-light dark:text-dark-bg"
      >
        {QUICK_WIN.badge}
      </span>
      <h3 className="mt-3 font-display text-2xl font-bold text-charcoal dark:text-ceramic-white">
        {QUICK_WIN.title}
      </h3>
      <p className="mt-1 text-xs font-mono text-tea-amber dark:text-tea-amber-light">
        {QUICK_WIN.kicker}
      </p>
      <p className="mt-4 text-sm md:text-base font-sans text-charcoal/80 dark:text-ceramic-white/70 leading-relaxed">
        {QUICK_WIN.summary}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_WIN.tags.map((tag) => (
          <span key={tag} className="tech-tag">
            {tag}
          </span>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="overflow-hidden"
          >
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {QUICK_WIN.sections.map((section) => (
                <div key={section.heading}>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-tea-amber dark:text-tea-amber-light mb-2">
                    {section.heading}
                  </h4>
                  <ul className="space-y-2">
                    {section.points.map((point, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm font-sans text-charcoal/80 dark:text-ceramic-white/70 leading-relaxed"
                      >
                        <span className="text-tea-amber dark:text-tea-amber-light mt-0.5 shrink-0">
                          &#x2022;
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <h4 className="text-xs font-mono uppercase tracking-wider text-tea-amber dark:text-tea-amber-light mb-2">
                Why It Matters
              </h4>
              <p className="text-sm font-sans italic text-charcoal/80 dark:text-ceramic-white/70 leading-relaxed">
                {QUICK_WIN.whyItMatters}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {QUICK_WIN.skills.map((skill) => (
                <span key={skill} className="tech-tag">
                  {skill}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen(!open)}
        className="mt-4 text-sm font-sans font-medium text-tea-amber dark:text-tea-amber-light
                   hover:underline transition-colors flex items-center gap-1"
      >
        {open ? "Collapse" : "View Details"}
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <polyline points="6 9 12 15 18 9" />
        </motion.svg>
      </button>
    </motion.div>
  );
}

export default function RecentWork() {
  const { ref, isInView } = useInView({ threshold: 0.1 });

  return (
    <section
      id="recent-work"
      className="py-24 md:py-32 px-6 bg-sage-soft/10 dark:bg-deep-forest/20 scroll-mt-20"
    >
      <div ref={ref} className="max-w-6xl mx-auto">
        <SectionHeading
          id="recent-work-heading"
          title="Fresh Infusions"
          subtitle="Recent work, May – December 2026"
        />

        <QuickWinCard isInView={isInView} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {RECENT_WORK.map((item, i) => (
            <motion.div
              key={item.title}
              className="p-5 rounded-2xl border border-bamboo-light/40 dark:border-deep-forest/50
                         bg-white dark:bg-dark-card
                         hover:shadow-md hover:shadow-tea-amber/5 transition-shadow duration-300"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 + i * 0.06, duration: 0.5, ease }}
            >
              <span className="tech-tag">{item.tag}</span>
              <h3 className="mt-3 font-sans text-base font-bold text-charcoal dark:text-ceramic-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm font-sans text-charcoal/75 dark:text-ceramic-white/65 leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
