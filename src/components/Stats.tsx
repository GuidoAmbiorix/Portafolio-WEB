"use client";

import CountUp from "react-countup";
import { motion } from "framer-motion";

const stats = [
  {
    num: 4,
    text: "Años de experiencia",
    suffix: "+",
  },
  {
    num: 15,
    text: "Proyectos completados",
    suffix: "+",
  },
  {
    num: 10,
    text: "Tecnologías dominadas",
    suffix: "+",
  },
  // {
  //   num: 100,
  //   text: "Satisfacción del cliente",
  //   suffix: "%",
  // },
];

const Stats = () => {
  return (
    <section className="pt-4 pb-12 xl:pt-0 xl:pb-0">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 xl:grid-cols-3 gap-6 max-w-[80vw] mx-auto xl:max-w-none">
          {stats.map((item, index) => {
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + index * 0.05, duration: 0.3 }}
                className="glass-card p-6 flex flex-col items-center justify-center gap-2 hover:shadow-glass-hover transition-all duration-200"
              >
                <div className="flex items-baseline gap-1">
                  <CountUp
                    end={item.num}
                    duration={2}
                    delay={0.5}
                    className="text-3xl xl:text-5xl font-bold bg-gradient-accent bg-clip-text text-transparent"
                  />
                  <span className="text-2xl xl:text-4xl font-bold text-accent">
                    {item.suffix}
                  </span>
                </div>
                <p className="text-sm text-center text-secondary/70 leading-snug">
                  {item.text}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Stats;
