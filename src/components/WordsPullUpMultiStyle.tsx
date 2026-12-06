import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import type { MotionStyle } from 'framer-motion';

export interface TextSegment {
  text: string;
  className?: string;
  style?: MotionStyle;
}

interface WordsPullUpMultiStyleProps {
  segments: TextSegment[];
  className?: string;
}

export function WordsPullUpMultiStyle({
  segments,
  className = '',
}: WordsPullUpMultiStyleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  const words: Array<{
    word: string;
    className?: string;
    style?: MotionStyle;
  }> = [];

  segments.forEach((segment) => {
    const splitWords = segment.text.trim().split(/\s+/);
    splitWords.forEach((word) => {
      if (word) {
        words.push({
          word,
          className: segment.className,
          style: segment.style,
        });
      }
    });
  });

  return (
    <div
      ref={ref}
      className={`inline-flex flex-wrap justify-center ${className}`}
    >
      {words.map((item, index) => (
        <motion.span
          key={`${item.word}-${index}`}
          initial={{ y: 20, opacity: 0 }}
          animate={isInView ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
          transition={{
            duration: 0.7,
            delay: index * 0.08,
            ease: [0.16, 1, 0.3, 1],
          }}
          className={`mr-[0.24em] inline-block last:mr-0 ${item.className ?? ''}`}
          style={item.style}
        >
          {item.word}
        </motion.span>
      ))}
    </div>
  );
}
