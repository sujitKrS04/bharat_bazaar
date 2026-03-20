import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import {
  Target, Users, Zap, Award, TrendingUp, Shield,
  ArrowRight, CheckCircle
} from 'lucide-react'
import Navbar from '../components/layout/Navbar'

const FEATURES = [
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Verified Suppliers',
    desc: 'Every seller is GST verified and manually approved by our team'
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: 'Competitive Pricing',
    desc: 'Direct from manufacturers — save up to 40% on bulk orders'
  },
  {
    icon: <Award className="w-6 h-6" />,
    title: 'Quality Assured',
    desc: 'Premium products with quality guarantees and easy returns'
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Fast Delivery',
    desc: 'Most orders dispatched within 48 hours across India'
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: 'Buyer Protection',
    desc: 'Secure escrow payments and full refund guarantee'
  },
  {
    icon: <Target className="w-6 h-6" />,
    title: 'MOQ Flexibility',
    desc: 'Find suppliers matching your minimum order quantity needs'
  },
]

const VALUES = [
  {
    title: 'Transparency',
    desc: 'No hidden charges. Clear pricing and terms for all transactions.'
  },
  {
    title: 'Trust',
    desc: 'Verified sellers and secure payments build lasting relationships.'
  },
  {
    title: 'Innovation',
    desc: 'Leveraging technology to simplify wholesale trading.'
  },
  {
    title: 'Impact',
    desc: 'Supporting Indian MSMEs and small businesses to grow.'
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }),
}

function SectionHeading({ children }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.h2
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      transition={{ duration: 0.45 }}
      className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white text-center mb-12"
    >
      {children}
    </motion.h2>
  )
}

export default function About() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0f0f] text-zinc-800 dark:text-zinc-200">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-white dark:bg-[#0f0f0f]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-brand-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-brand-500/8 blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-24 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-6xl font-extrabold mb-6 text-zinc-900 dark:text-white"
          >
            About <span className="text-brand-500">BharatBazaar</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-xl text-zinc-600 dark:text-zinc-400 max-w-3xl mx-auto"
          >
            India's trusted B2B wholesale marketplace connecting businesses with verified suppliers across the nation
          </motion.p>
        </div>
      </section>

      {/* Our Mission */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-extrabold text-zinc-900 dark:text-white mb-4">Our Mission</h2>
            <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-4 leading-relaxed">
              We're building India's most trusted wholesale marketplace, empowering small and medium businesses to source products directly from verified suppliers.
            </p>
            <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
              Our mission is to eliminate middlemen, reduce costs, and create transparent trade relationships that help Indian businesses grow faster.
            </p>
            <ul className="space-y-3">
              {['Empower Indian businesses', 'Ensure fair pricing', 'Build trust through transparency'].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative rounded-2xl overflow-hidden shadow-2xl"
          >
            <img
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=600"
              alt="Our team"
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading>Why Choose BharatBazaar?</SectionHeading>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
                className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-100 dark:border-zinc-800 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-700 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 mb-4">
                  {f.icon}
                </div>
                <h3 className="font-bold text-zinc-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        <SectionHeading>Our Core Values</SectionHeading>
        <div className="grid md:grid-cols-2 gap-8">
          {VALUES.map((v, i) => (
            <motion.div
              key={v.title}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="border-l-4 border-brand-500 pl-6"
            >
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{v.title}</h3>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{v.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gradient-to-r from-brand-500 to-brand-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-white text-center">
            {[
              { label: 'Verified Sellers', value: '500+' },
              { label: 'Active Buyers', value: '50K+' },
              { label: 'Products Listed', value: '10K+' },
              { label: 'Pan-India States', value: '28' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-4xl font-extrabold mb-1">{stat.value}</div>
                <div className="text-white/80 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white mb-4"
        >
          Ready to Start Trading?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-xl text-zinc-600 dark:text-zinc-400 mb-8 max-w-2xl mx-auto"
        >
          Join thousands of businesses using BharatBazaar for wholesale trading
        </motion.p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/register?role=buyer"
            className="inline-flex items-center justify-center gap-2 bg-brand-500 text-white font-semibold py-3 px-8 rounded-xl hover:bg-brand-600 transition-colors"
          >
            Start Buying <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/register?role=seller"
            className="inline-flex items-center justify-center gap-2 bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-white font-semibold py-3 px-8 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
          >
            Become a Supplier <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
