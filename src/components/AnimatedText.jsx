import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

function Char({ char, progress, range }) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <span className="relative">
      {/* invisible placeholder keeps layout stable */}
      <span className="invisible">{char}</span>
      <motion.span className="absolute left-0 top-0" style={{ opacity }}>
        {char}
      </motion.span>
    </span>
  );
}

export default function AnimatedText({ text, className = '', style }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.8', 'end 0.2'],
  });

  const chars = text.split('');
  const total = chars.length;

  return (
    <p ref={ref} className={className} style={style}>
      {chars.map((char, i) => {
        const start = i / total;
        const end = start + 1 / total;
        return (
          <Char key={i} char={char} progress={scrollYProgress} range={[start, end]} />
        );
      })}
    </p>
  );
}
