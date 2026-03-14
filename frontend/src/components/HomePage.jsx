import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { FiCpu, FiMic } from 'react-icons/fi';

// Generates random bubbles with theme colors
const FloatingBubbles = () => {
  const bubbles = useMemo(() => {
    const colors = ['#FACC15', '#723D46', '#FEF08A', '#C9CBA3'];
    return Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      size: Math.random() * 80 + 20, // 20px to 100px
      left: `${Math.random() * 100}%`,
      delay: Math.random() * 5,
      duration: Math.random() * 10 + 15, // 15s to 25s
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.05 + 0.02, // 2% to 7% opacity
    }));
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {bubbles.map((b) => (
        <motion.div
          key={b.id}
          className="absolute rounded-full blur-sm"
          style={{
            width: b.size,
            height: b.size,
            left: b.left,
            bottom: -150, // Start below the screen
            background: b.color,
            opacity: b.opacity,
          }}
          animate={{
            y: [0, -window.innerHeight - 300], // Float way up past the top
            x: [0, Math.random() * 100 - 50, Math.random() * 100 - 50, 0] // Sway side to side
          }}
          transition={{
            duration: b.duration,
            repeat: Infinity,
            delay: b.delay,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
};

export default function HomePage({ onGetStarted }) {
  return (
    <div
      className="w-full relative overflow-x-hidden selection:bg-yellow/30 selection:text-lemon"
      style={{ background: '#121212' }}
    >
      <FloatingBubbles />

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center relative z-10 pt-10">
        {/* Subtle radial glow behind logo */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none z-0"
          style={{
            background: 'radial-gradient(circle, rgba(250, 204, 21, 0.06) 0%, transparent 70%)',
          }}
        />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-extrabold mb-8 relative z-10"
          style={{
            background: 'linear-gradient(135deg, #FACC15, #ca8a04)',
            color: '#121212',
            boxShadow: '0 8px 30px rgba(250, 204, 21, 0.35), 0 0 60px rgba(250, 204, 21, 0.1)',
          }}
        >
          BI
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-5xl md:text-6xl font-extrabold text-center leading-tight mb-4 relative z-10 px-4"
          style={{
            background: 'linear-gradient(135deg, #FACC15, #FEF08A)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',

          }}
        >
          Conversational Business
          <br />
          Intelligence
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-sage/40 text-base md:text-lg max-w-md text-center mb-12 relative z-10 px-4"
        >
          Talk to your data like a financial analyst. Upload, query, and visualize — powered by AI.
        </motion.p>

        {/* GET STARTED Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          whileHover={{ scale: 1.05, boxShadow: '0 12px 40px rgba(250, 204, 21, 0.45)' }}
          whileTap={{ scale: 0.97 }}
          onClick={onGetStarted}
          className="relative z-10 px-10 py-4 rounded-2xl text-lg font-bold tracking-wide transition-all cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, #FACC15, #723D46)',
            color: '#FEF08A',
            boxShadow: '0 8px 30px rgba(250, 204, 21, 0.3)',
            border: '1px solid rgba(250, 204, 21, 0.3)',
          }}
        >
          GET STARTED
        </motion.button>

        {/* Mouse scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-10 flex flex-col items-center gap-2 text-sage/30 text-xs tracking-widest uppercase font-medium z-10"
        >
          <span>Scroll to Discover</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-5 h-8 border-2 border-sage/20 rounded-full flex justify-center p-1"
          >
            <div className="w-1 h-2 rounded-full bg-sage/40" />
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="min-h-screen flex flex-col items-center justify-center relative z-10 py-32 px-6">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          viewport={{ once: true, margin: '-100px' }}
          className="text-center mb-20 max-w-2xl"
        >
          <h2
            className="text-4xl md:text-5xl font-extrabold mb-6"
            style={{
              background: 'linear-gradient(135deg, #FEF08A, #FACC15)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Powerful AI Features
          </h2>
          <p className="text-sage/50 text-base md:text-lg leading-relaxed">
            Analyze, interact with, and export your data effortlessly using our AI-powered analytics platform.
          </p>
        </motion.div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl w-full">
          {/* Card 1 */}
          <motion.div
            initial={{ opacity: 0, x: -100, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            viewport={{ once: false, amount: 0.2 }}
            whileHover={{ scale: 1.03 }}
            className="relative group p-8 rounded-[24px] cursor-pointer"
            style={{
              background: 'rgba(114, 61, 70, 0.15)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(250, 204, 21, 0.1)',
              boxShadow: '0 10px 40px -10px rgba(0,0,0,0.5)',
            }}
          >
            {/* Subtle Gradient Hover Glow */}
            <div className="absolute inset-0 rounded-[24px] bg-gradient-to-br from-yellow/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-8 transform group-hover:-translate-y-1 transition-transform duration-300"
              style={{
                background: 'linear-gradient(135deg, rgba(250, 204, 21, 0.2), rgba(114, 61, 70, 0.3))',
                color: '#FACC15',
                border: '1px solid rgba(250, 204, 21, 0.2)',
                boxShadow: '0 4px 20px rgba(250, 204, 21, 0.15)',
              }}
            >
              <FiCpu />
            </div>
            <h3 className="text-2xl font-bold text-lemon/90 mb-4 transition-colors group-hover:text-lemon">
              Integrated AI Analysis
            </h3>
            <p className="text-sage/60 leading-relaxed text-[15px]">
              Upload your CSV data and let the built-in AI automatically analyze it. The system intelligently detects patterns, generates insights and visualizes your data into meaningful analytics within seconds.
            </p>
          </motion.div>

          {/* Card 2 */}
          <motion.div
            initial={{ opacity: 0, x: 100, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
            viewport={{ once: false, amount: 0.2 }}
            whileHover={{ scale: 1.03 }}
            className="relative group p-8 rounded-[24px] cursor-pointer"
            style={{
              background: 'rgba(114, 61, 70, 0.15)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(250, 204, 21, 0.1)',
              boxShadow: '0 10px 40px -10px rgba(0,0,0,0.5)',
            }}
          >
            {/* Subtle Gradient Hover Glow */}
            <div className="absolute inset-0 rounded-[24px] bg-gradient-to-bl from-yellow/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-8 transform group-hover:-translate-y-1 transition-transform duration-300"
              style={{
                background: 'linear-gradient(135deg, rgba(254, 240, 138, 0.15), rgba(114, 61, 70, 0.3))',
                color: '#FEF08A',
                border: '1px solid rgba(254, 240, 138, 0.15)',
                boxShadow: '0 4px 20px rgba(254, 240, 138, 0.1)',
              }}
            >
              <FiMic />
            </div>
            <h3 className="text-2xl font-bold text-lemon/90 mb-4 transition-colors group-hover:text-lemon">
              Smart Insights & Voice Assistant
            </h3>
            <p className="text-sage/60 leading-relaxed text-[15px]">
              Export your generated analytics instantly and interact with your data using a built-in voice assistant. Ask questions, track insights, and control the dashboard using natural voice commands.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
