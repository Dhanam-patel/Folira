const fs = require('fs');

let content = fs.readFileSync('src/views/Onboarding.tsx', 'utf8');

// 1. Imports
content = content.replace(
  "import { useState, useRef } from 'react';",
  "import { useState, useRef, useEffect } from 'react';\nimport { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';\nimport { PremiumLoader } from '../components/PremiumLoader';\nimport { AnimatedCounter } from '../components/AnimatedCounter';"
);

// 2. State & Hooks
const hookTarget = "export function Onboarding() {";
const hooks = `export function Onboarding() {
  const [loaderFinished, setLoaderFinished] = useState(() => !!sessionStorage.getItem('hasSeenFolioLoader'));
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: containerRef });
  const navBg = useTransform(scrollYProgress, [0, 0.05], ['rgba(0,0,0,0)', 'rgba(0,0,0,0.8)']);
  const navBlur = useTransform(scrollYProgress, [0, 0.05], ['blur(0px)', 'blur(12px)']);
  const navBorder = useTransform(scrollYProgress, [0, 0.05], ['rgba(255,255,255,0)', 'rgba(255,255,255,0.1)']);
`;
content = content.replace(hookTarget, hooks);

// 3. Remove old scroll handler
content = content.replace(/const \[scrollProgress, setScrollProgress\] = useState\(0\);[\s\S]*?const handleScroll = \(e: React\.UIEvent<HTMLDivElement>\) => \{[\s\S]*?\}[\s\S]*?\};\n/, '');

// 4. Update Root Div in HERO Mode
const rootTarget = `<div onScroll={handleScroll} className=\"flex-1 min-h-screen bg-black text-[#ffffff] overflow-y-auto scroll-smooth selection:bg-primary/30 selection:text-white [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]\">`;
const rootReplacement = `{!loaderFinished && <PremiumLoader onComplete={() => setLoaderFinished(true)} />}\n    <div ref={containerRef} className=\"flex-1 min-h-screen bg-black text-[#ffffff] overflow-y-auto scroll-smooth selection:bg-primary/30 selection:text-white [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]\">`;
content = content.replace(rootTarget, rootReplacement);

// 5. Update Scroll Progress Bar to use Framer Motion
content = content.replace(
  /<div className="sticky top-0 left-0 h-\[3px\] bg-primary z-\[100\] transition-all duration-75" style=\{\{ width: `\$\{scrollProgress\}%` \}\}\><\/div>/,
  '<motion.div className="sticky top-0 left-0 h-[3px] bg-primary z-[100] origin-left" style={{ scaleX: scrollYProgress }}></motion.div>'
);

// 6. Navbar Animation
content = content.replace(
  /<nav className="sticky top-0 z-50 flex items-center justify-between px-8 py-4 max-w-7xl mx-auto border-b border-outline\/30 bg-black\/80 backdrop-blur-md">/,
  '<motion.nav style={{ backgroundColor: navBg, backdropFilter: navBlur, borderBottomColor: navBorder }} className="sticky top-0 z-50 flex items-center justify-between px-8 py-4 max-w-7xl mx-auto border-b border-transparent">'
);
content = content.replace(/<\/nav>/, '</motion.nav>');

// 7. Hero Container wrapper
content = content.replace(
  /<div className="max-w-7xl mx-auto w-full px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-12 relative z-10">/,
  `<motion.div 
          initial="hidden" 
          animate={loaderFinished ? "visible" : "hidden"} 
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
          }}
          className="max-w-7xl mx-auto w-full px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-12 relative z-10"
        >`
);

// 8. Stagger Text and Elements
const textTarget = `<div className="inline-block mb-6 uppercase tracking-widest text-primary text-[10px] font-bold">`;
content = content.replace(textTarget, `<motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="inline-block mb-6 uppercase tracking-widest text-primary text-[10px] font-bold">`);

content = content.replace(
  /<h1 className="text-5xl lg:text-7xl font-display font-bold leading-\[1\.05\] tracking-tight mb-6 text-white">\s*Turn Your Resume Into Opportunities<span className="text-primary">\.<\/span>\s*<\/h1>/,
  `<motion.h1 variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="text-5xl lg:text-7xl font-display font-bold leading-[1.05] tracking-tight mb-6 text-white">
              Turn Your Resume Into Opportunities<span className="text-primary">.</span>
            </motion.h1>`
);

content = content.replace(
  /<p className="text-lg text-text-secondary leading-relaxed mb-10 max-w-md">/,
  `<motion.p variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="text-lg text-text-secondary leading-relaxed mb-10 max-w-md">`
);
content = content.replace(/stand out and get hired\.\n\s*<\/p>/, 'stand out and get hired.\n            </motion.p>');

content = content.replace(
  /<div className="flex items-center gap-4 mb-10">/,
  `<motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="flex items-center gap-4 mb-10">`
);
content = content.replace(/<\/button>\n\s*<\/div>\n\s*\{\/\* Social Proof Avatars/, '</button>\n            </motion.div>\n\n          {/* Social Proof Avatars');


content = content.replace(
  /<div className="flex items-center gap-4">\s*<div className="flex -space-x-3">/,
  `<motion.div variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }} className="flex items-center gap-4">\n            <div className="flex -space-x-3">`
);
content = content.replace(/<\/div>\n\s*<\/div>\n\n\s*\{\/\* Empty right column/, '</div>\n          </motion.div>\n        </div>\n\n        {/* Empty right column');

// Close motion.div for Left copy and buttons
content = content.replace(
  /\{\/\* Empty right column for grid layout so the background image shows clearly \*\/\}\n\s*<div className="hidden lg:block"><\/div>\n\s*<\/div>/,
  '{/* Empty right column for grid layout so the background image shows clearly */}\n        <div className="hidden lg:block"></div>\n        </motion.div>'
);


// 9. Bento Box Feature Cards Animation
const bentoBoxContentRegex = /\{\/\* 4\. Features Bento Box \*\/\}[\s\S]*?grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6\">/g;
content = content.replace(bentoBoxContentRegex, match => {
  return match + '\n          {/* Framer Motion Wrapper for cards */}';
});

content = content.replace(
  /<div key=\{i\} className="bg-\[#101014\] border border-\[#27272a\] hover:border-primary\/50 hover:bg-\[#141419\] rounded-2xl p-8 transition-all group flex flex-col items-start cursor-pointer">/g,
  '<motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.5, delay: i * 0.1 }} whileHover={{ y: -6 }} className="bg-[#101014] border border-[#27272a] hover:border-primary/50 hover:bg-[#141419] rounded-2xl p-8 transition-all group flex flex-col items-start cursor-pointer">'
);
content = content.replace(
  /<ArrowRight size=\{16\} className="text-primary mt-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all" \/>\n\s*<\/div>/g,
  '<ArrowRight size={16} className="text-primary mt-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />\n            </motion.div>'
);

// 10. Update Stats to use AnimatedCounter
content = content.replace(/<div className="text-5xl font-display font-black text-white mb-2">10K\+<\/div>/, '<div className="text-5xl font-display font-black text-white mb-2"><AnimatedCounter value={10} format={(v) => Math.floor(v) + "K+"} /></div>');
content = content.replace(/<div className="text-5xl font-display font-black text-white mb-2">50K\+<\/div>/, '<div className="text-5xl font-display font-black text-white mb-2"><AnimatedCounter value={50} format={(v) => Math.floor(v) + "K+"} /></div>');
content = content.replace(/<div className="text-5xl font-display font-black text-white mb-2">95%<\/div>/, '<div className="text-5xl font-display font-black text-white mb-2"><AnimatedCounter value={95} format={(v) => Math.floor(v) + "%"} /></div>');
content = content.replace(/<div className="text-5xl font-display font-black text-primary mb-2">4\.9\/5<\/div>/, '<div className="text-5xl font-display font-black text-primary mb-2"><AnimatedCounter value={4.9} format={(v) => v.toFixed(1) + "/5"} /></div>');


fs.writeFileSync('src/views/Onboarding.tsx', content);
