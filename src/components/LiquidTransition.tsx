"use client";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import React from "react";

const LiquidTransition = () => {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait">
      <div key={pathname}>
        {/* Single optimized liquid blob */}
        <motion.div
          initial={{ scale: 0, opacity: 1 }}
          animate={{
            scale: [0, 2, 3.5],
            opacity: [1, 0.6, 0],
          }}
          transition={{
            duration: 0.4,
            ease: [0.43, 0.13, 0.23, 0.96],
            times: [0, 0.5, 1]
          }}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] pointer-events-none z-50"
          style={{ willChange: 'transform, opacity' }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-accent via-cyan/60 to-accent-light/40 rounded-full blur-3xl" />
        </motion.div>

        {/* Glass overlay */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{
            duration: 0.3,
            delay: 0.1,
            ease: "easeOut"
          }}
          className="fixed inset-0 backdrop-blur-sm bg-primary/80 pointer-events-none z-40"
          style={{ willChange: 'opacity' }}
        />
      </div>
    </AnimatePresence>
  );
};

export default LiquidTransition;
