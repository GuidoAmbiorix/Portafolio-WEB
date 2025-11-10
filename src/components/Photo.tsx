"use client";

import { motion } from "framer-motion";
import Image from "next/image";

const Photo = () => {
  return (
    <div className="w-full h-full relative flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{
          opacity: 1,
          scale: 1,
          transition: {
            delay: 0.15,
            duration: 0.4,
            ease: [0.43, 0.13, 0.23, 0.96],
          },
        }}
        className="relative"
      >
        {/* Blob morphing background layers */}
        <motion.div
          animate={{
            rotate: [0, 360],
            scale: [1, 1.03, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 -z-10"
          style={{ willChange: 'transform' }}
        >
          {/* Blob 1 - Outer glow */}

          {/* Blob 2 - Middle layer */}
        </motion.div>

        {/* Glass container for image */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
          className="relative w-[280px] h-[280px] xl:w-[460px] xl:h-[460px] rounded-full overflow-hidden"
        >
          {/* Glass effect border */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/40 via-white/20 to-white/10 backdrop-blur-sm border-4 border-white/50 shadow-glow" />

          {/* Image container */}
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{
              opacity: 1,
              scale: 1,
              transition: { delay: 0.25, duration: 0.4, ease: "easeOut" },
            }}
            className="absolute inset-4 rounded-full overflow-hidden bg-gradient-to-br from-primary-light to-primary"
          >
            <Image
              src="/assets/Photo curriculum Cropped.png"
              priority
              quality={100}
              fill
              alt="Guido Ambiorix"
              className="object-cover scale-110"
            />
          </motion.div>

          {/* Animated light reflection */}
        </motion.div>

        {/* Floating particles/orbs around the photo */}
        {[...Array(1)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -25, 0],
              x: [0, Math.sin(i) * 15, 0],
              scale: [1, 1.15, 1],
              opacity: [0.4, 0.7, 0.4],
            }}
            transition={{
              duration: 3.5 + i,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.3,
            }}
            className="absolute rounded-full backdrop-blur-md bg-white/30 border border-white/40 shadow-glow"
            style={{
              width: `${40 + i * 20}px`,
              height: `${40 + i * 20}px`,
              top: `${20 + i * 15}%`,
              right: `${-10 - i * 10}%`,
              willChange: 'transform, opacity',
            }}
          />
        ))}

        {/* Orbiting rings */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 -z-20"
          style={{ willChange: 'transform' }}
        >
          <motion.div
            className="absolute top-1/4 left-0 w-3 h-3 rounded-full bg-gradient-accent shadow-glow"
            animate={{
              scale: [1, 1.4, 1],
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ willChange: 'transform' }}
          />
          <motion.div
            className="absolute bottom-1/4 right-0 w-4 h-4 rounded-full bg-gradient-to-r from-cyan to-accent-light shadow-glow"
            animate={{
              scale: [1, 1.4, 1],
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.4,
            }}
            style={{ willChange: 'transform' }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Photo;
