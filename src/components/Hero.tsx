import { motion } from 'framer-motion';
import atharLogo from '../assets/athar-logo.svg';
import { WordsPullUp } from './WordsPullUp';

export function Hero() {
  return (
    <section className="h-screen w-full bg-black p-4 md:p-6">
      <div className="relative h-full w-full overflow-hidden rounded-2xl md:rounded-[2rem]">
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4"
        />

        {/* Noise Overlay */}
        <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.7] mix-blend-overlay" />

        {/* Gradient Overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />

        {/* Overlaid Logo + ATHAR team + R&D department */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-6 sm:p-10 md:p-12 lg:p-14">
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="flex flex-col items-start gap-4 lg:col-span-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <img
                  src={atharLogo}
                  alt="ATHAR logo"
                  className="h-20 w-20 object-contain sm:h-24 sm:w-24 md:h-28 md:w-28"
                />
              </motion.div>

              <WordsPullUp
                text="ATHAR team"
                className="text-[14vw] font-medium leading-[0.88] tracking-[-0.05em] sm:text-[11vw] md:text-[9vw] lg:text-[7.5vw]"
                style={{ color: '#E1E0CC' }}
              />
            </div>

            <div className="flex flex-col items-start lg:col-span-4 lg:items-end lg:pb-2">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.35,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-serif text-2xl italic tracking-wide text-primary sm:text-3xl md:text-4xl"
              >
                R&amp;D department
              </motion.p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
