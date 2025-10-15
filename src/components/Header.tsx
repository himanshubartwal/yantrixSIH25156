'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

export default function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="relative z-10 pt-6 pb-4"
    >
      <div className="flex items-center justify-center gap-2 px-4 flex-wrap">
        <motion.div
          className="flex items-center gap-2"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <motion.div
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <Image
              src="/logo.png"
              alt="Yantrix logo"
              width={180}
              height={180}
              className="w-32 h-32 md:w-44 md:h-44 object-contain drop-shadow-2xl max-w-[35vw] max-h-[35vw]"
              priority
            />
          </motion.div>
          
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            whileHover={{ scale: 1.02 }}
          >
            <Image
              src="/wordmark.png"
              alt="Yantrix"
              width={200}
              height={160}
              className="h-32 md:h-40 w-auto object-contain drop-shadow-xl -ml-2 max-w-[50vw]"
              priority
            />
          </motion.div>
        </motion.div>
      </div>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="text-center text-muted text-sm mt-2 px-4"
      >
        Exploring the geometry of ancient astronomical instruments
      </motion.p>
    </motion.header>
  );
}
