"use client";

import { motion } from "framer-motion";
import { useInView } from "@/hooks/useInView";
import SectionHeading from "./SectionHeading";
import { RECENT_WORK } from "@/lib/data";

const ease = [0.25, 0.1, 0.25, 1];

export default function RecentWork() {
  const { ref, isInView } = useInView({ threshold: 0.1 });

  return (
    <section
      id="recent-work"
      className="py-24 md:py-32 px-6 bg-sage-soft/10 dark:bg-deep-forest/20 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto">
        <SectionHeading
          id="recent-work-heading"
          title="Fresh Infusions"
          subtitle="Recent work, May – November 2026"
        />

        <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
          {RECENT_WORK.map((item, i) => (
            <motion.div
              key={item.title}
              className="p-5 rounded-2xl border border-bamboo-light/40 dark:border-deep-forest/50
                         bg-white dark:bg-dark-card
                         hover:shadow-md hover:shadow-tea-amber/5 transition-shadow duration-300"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.06, duration: 0.5, ease }}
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
