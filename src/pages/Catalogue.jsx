import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { ArrowRight, Lock, Store } from 'lucide-react'
import Navbar from '../components/layout/Navbar'

const CATEGORIES = [
  { name: 'Apparel & Textiles', slug: 'textiles', count: 2400, img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400' },
  { name: 'Electronics', slug: 'electronics', count: 1800, img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400' },
  { name: 'FMCG & Groceries', slug: 'fmcg', count: 3200, img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400' },
  { name: 'Spices & Agro', slug: 'spices', count: 950, img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400' },
  { name: 'Home & Furniture', slug: 'furniture', count: 1100, img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400' },
  { name: 'Industrial Goods', slug: 'industrial', count: 780, img: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=400' },
  { name: 'Stationery & Office', slug: 'stationery', count: 640, img: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=400' },
  { name: 'Beauty & Personal Care', slug: 'beauty', count: 1350, img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400' },
]

const PRODUCTS = [
  {
    id: 1, name: 'Pure Cotton T-Shirt (White)', category: 'Apparel & Textiles',
    img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
  },
  {
    id: 2, name: 'Samsung A-Series Bulk Pack', category: 'Electronics',
    img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400',
  },
  {
    id: 3, name: 'Aashirvaad Atta 10kg (Case of 6)', category: 'FMCG & Groceries',
    img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400',
  },
  {
    id: 4, name: 'Everest Garam Masala 500g', category: 'Spices & Agro',
    img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400',
  },
  {
    id: 5, name: 'Nilkamal Plastic Chair', category: 'Home & Furniture',
    img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400',
  },
  {
    id: 6, name: 'Industrial Safety Helmet (IS Certified)', category: 'Industrial Goods',
    img: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=400',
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

export default function Catalogue() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0f0f] text-zinc-800 dark:text-zinc-200">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-r from-brand-500 to-brand-600 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-white">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-extrabold mb-4"
          >
            Browse Our Catalogue
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg text-white/80 max-w-2xl mx-auto"
          >
            10,000+ products from verified suppliers across all categories
          </motion.p>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <SectionHeading>Shop by Category</SectionHeading>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-5">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.slug}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
            >
              <div className="group relative block rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800 hover:border-brand-500 dark:hover:border-brand-500 hover:shadow-lg hover:shadow-brand-500/10 transition-all duration-300 cursor-pointer">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={cat.img}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <div className="text-white font-bold text-sm leading-tight">{cat.name}</div>
                  <div className="text-white/70 text-xs mt-0.5">{cat.count.toLocaleString('en-IN')} products</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products Preview */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading>Featured Products</SectionHeading>
          <div className="flex md:grid md:grid-cols-3 gap-4 overflow-x-auto md:overflow-visible pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0">
            {PRODUCTS.map((p, i) => (
              <motion.div
                key={p.id}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
                className="shrink-0 w-64 md:w-auto bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 overflow-hidden hover:shadow-lg hover:border-brand-200 dark:hover:border-brand-700 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={p.img}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 left-2 bg-brand-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                    {p.category}
                  </span>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-zinc-900 dark:text-white text-sm leading-snug mb-4 line-clamp-2">
                    {p.name}
                  </h3>
                  <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-3 text-center text-xs text-zinc-600 dark:text-zinc-400 font-medium flex items-center justify-center gap-2 mt-auto">
                    <Lock className="w-4 h-4" />
                    Sign in to see pricing
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Login CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-brand-500/10 to-brand-600/10 dark:from-brand-900/20 dark:to-brand-900/20 rounded-2xl border border-brand-200 dark:border-brand-800 p-8 md:p-12 text-center"
        >
          <h2 className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white mb-4">
            See Full Details & Pricing
          </h2>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-8 max-w-2xl mx-auto">
            Get access to complete product information, pricing, MOQ details, and place bulk orders
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register?role=buyer"
              className="inline-flex items-center justify-center gap-2 bg-brand-500 text-white font-semibold py-3 px-8 rounded-xl hover:bg-brand-600 transition-colors"
            >
              Register as Buyer <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 bg-white dark:bg-zinc-900 text-brand-600 dark:text-brand-400 font-semibold py-3 px-8 rounded-xl border border-brand-200 dark:border-brand-800 hover:bg-brand-50 dark:hover:bg-zinc-800 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Why Register */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading>Why Register on BharatBazaar?</SectionHeading>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: '💰',
                title: 'Wholesale Pricing',
                desc: 'Get direct pricing from manufacturers — save up to 40% on bulk orders'
              },
              {
                icon: '🔒',
                title: 'Secure Payments',
                desc: 'Escrow-based payments with buyer protection guarantee'
              },
              {
                icon: '🚚',
                title: 'Fast Delivery',
                desc: 'Most orders dispatched within 48 hours across India'
              },
              {
                icon: '✅',
                title: 'Verified Sellers',
                desc: 'All suppliers are GST verified and manually approved'
              },
              {
                icon: '🛒',
                title: 'Easy Ordering',
                desc: 'Browse, compare, and place bulk orders in minutes'
              },
              {
                icon: '📧',
                title: 'Direct Contact',
                desc: 'Connect directly with suppliers for negotiations'
              },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-700 transition-all text-center"
              >
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-bold text-zinc-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-gradient-to-r from-brand-500 to-brand-600 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center text-white">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-extrabold mb-4"
          >
            Ready to Start Buying?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg text-white/80 mb-8"
          >
            Join 50,000+ businesses buying wholesale on BharatBazaar
          </motion.p>
          <Link
            to="/register?role=buyer"
            className="inline-flex items-center gap-2 bg-white text-brand-600 font-semibold py-3 px-8 rounded-xl hover:bg-white/90 transition-colors"
          >
            Start Shopping Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
