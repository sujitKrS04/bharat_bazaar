import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import {
  ArrowRight, ShoppingBag, Store, Instagram, Linkedin, Twitter,
  MessageCircle, Star, MapPin, Phone, Mail, ChevronRight,
  ShieldCheck, BadgeDollarSign, Package, Flag, Zap, Lock,
  ShoppingCart, Eye,
} from 'lucide-react'
import Navbar from '../components/layout/Navbar'

// ─── Data ────────────────────────────────────────────────────────────────────

const HERO_IMAGES = [
  { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', alt: 'Indian Textiles' },
  { url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600', alt: 'Spices' },
  { url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600', alt: 'Electronics' },
  { url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600', alt: 'FMCG' },
  { url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600', alt: 'Furniture' },
]

const STATS = [
  { value: 10000, suffix: '+', label: 'Products' },
  { value: 500, suffix: '+', label: 'Verified Sellers' },
  { value: 50000, suffix: '+', label: 'Buyers' },
  { value: 50, prefix: '₹', suffix: ' Cr+ GMV', label: '' },
]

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
    price: '₹85', unit: 'piece', moq: 100, seller: 'Delhi Textiles', city: 'Surat',
    img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
  },
  {
    id: 2, name: 'Samsung A-Series Bulk Pack', category: 'Electronics',
    price: '₹12,500', unit: 'piece', moq: 10, seller: 'TechSource', city: 'Mumbai',
    img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400',
  },
  {
    id: 3, name: 'Aashirvaad Atta 10kg (Case of 6)', category: 'FMCG & Groceries',
    price: '₹1,850', unit: 'case', moq: 20, seller: 'FoodHub', city: 'Bangalore',
    img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400',
  },
  {
    id: 4, name: 'Everest Garam Masala 500g', category: 'Spices & Agro',
    price: '₹180', unit: 'pack', moq: 50, seller: 'SpiceKing', city: 'Guntur',
    img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400',
  },
  {
    id: 5, name: 'Nilkamal Plastic Chair', category: 'Home & Furniture',
    price: '₹680', unit: 'piece', moq: 25, seller: 'HomePro', city: 'Ahmedabad',
    img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400',
  },
  {
    id: 6, name: 'Industrial Safety Helmet (IS Certified)', category: 'Industrial Goods',
    price: '₹145', unit: 'piece', moq: 50, seller: 'SafetyFirst', city: 'Pune',
    img: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=400',
  },
  {
    id: 7, name: 'Navneet A4 Notebooks (Box of 100)', category: 'Stationery & Office',
    price: '₹2,200', unit: 'box', moq: 10, seller: 'StatStation', city: 'Mumbai',
    img: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=400',
  },
  {
    id: 8, name: 'Himalaya Face Wash 100ml', category: 'Beauty & Personal Care',
    price: '₹72', unit: 'piece', moq: 144, seller: 'BeautyWholesale', city: 'Hyderabad',
    img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400',
  },
]

const BUYER_STEPS = [
  { icon: '📝', title: 'Register Free', desc: 'Create your buyer account in under 2 minutes' },
  { icon: '🔍', title: 'Browse Products', desc: 'Explore 10,000+ wholesale products by category' },
  { icon: '📦', title: 'Place Bulk Order', desc: 'Select MOQ, negotiate, and confirm your order' },
  { icon: '🚚', title: 'Get Delivery', desc: 'Pan-India delivery tracked in real-time' },
]

const SELLER_STEPS = [
  { icon: '🏪', title: 'Apply to Sell', desc: 'Submit your GST details and business info' },
  { icon: '✅', title: 'Get Approved', desc: 'Our team reviews and approves within 24 hours' },
  { icon: '📋', title: 'List Products', desc: 'Add products with prices, MOQ, and images' },
  { icon: '💰', title: 'Accept Orders', desc: 'Receive bulk orders and grow your business' },
]

const WHY_FEATURES = [
  { icon: <ShieldCheck className="w-6 h-6" />, title: 'Verified Suppliers', desc: 'All sellers are GST verified and manually approved before going live.' },
  { icon: <BadgeDollarSign className="w-6 h-6" />, title: 'Best Wholesale Prices', desc: 'Direct from manufacturer, no middlemen markup. Save up to 40%.' },
  { icon: <Package className="w-6 h-6" />, title: 'MOQ Flexibility', desc: 'Find suppliers matching your minimum order quantity needs.' },
  { icon: <Flag className="w-6 h-6" />, title: 'Made in India First', desc: 'Prioritizing Indian manufacturers and MSMEs for Atmanirbhar Bharat.' },
  { icon: <Zap className="w-6 h-6" />, title: 'Quick Turnaround', desc: 'Most orders dispatched within 48 hours of confirmation.' },
  { icon: <Lock className="w-6 h-6" />, title: 'Buyer Protection', desc: 'Secure escrow-based payments. Full refund if order not delivered.' },
]

const SELLERS = [
  { name: 'Delhi Fab House', city: 'Surat', category: 'Textiles', orders: '12,400', rating: 4, img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=80' },
  { name: 'TechBulk India', city: 'Mumbai', category: 'Electronics', orders: '8,200', rating: 5, img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=80' },
  { name: 'Spice Garden Exports', city: 'Guntur', category: 'Spices & Agro', orders: '9,700', rating: 5, img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=80' },
  { name: 'Kirana Wholesale Co', city: 'Bangalore', category: 'FMCG', orders: '15,300', rating: 4, img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=80' },
  { name: 'Safeware Industries', city: 'Pune', category: 'Industrial', orders: '5,600', rating: 4, img: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=80' },
  { name: 'HomeStyle Wholesale', city: 'Ahmedabad', category: 'Furniture', orders: '7,800', rating: 5, img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=80' },
]

const TESTIMONIALS = [
  { quote: 'Got 200 T-shirts at half the market rate. Delivery in 3 days to Jaipur. Absolutely amazing experience!', name: 'Rakesh Sharma', role: 'Retailer', city: 'Jaipur', rating: 5 },
  { quote: 'Listing our spice products was easy. We received orders from 15 states within the very first month!', name: 'Priya Venkatesh', role: 'Supplier', city: 'Guntur', rating: 5 },
  { quote: 'Best B2B platform for Kirana store owners. Prices are genuinely wholesale — no hidden charges.', name: 'Mohammed Arif', role: 'Shop Owner', city: 'Hyderabad', rating: 4 },
]

const STATES = ['Maharashtra', 'Delhi', 'Gujarat', 'Karnataka', 'Tamil Nadu', 'Telangana', 'Rajasthan', 'West Bengal', 'Punjab', 'UP', '+ 18 more states']

// ─── Animation Variants ───────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }),
}

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
}

// ─── Reusable animated section heading ───────────────────────────────────────

function SectionHeading({ children }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.h2
      ref={ref}
      variants={fadeIn}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white text-center mb-12"
    >
      {children}
    </motion.h2>
  )
}

// ─── Animated counter ────────────────────────────────────────────────────────

function Counter({ target, prefix = '', suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    const duration = 1800
    const steps = 60
    const inc = target / steps
    let current = 0
    const t = setInterval(() => {
      current += inc
      if (current >= target) {
        setCount(target)
        clearInterval(t)
      } else {
        setCount(Math.floor(current))
      }
    }, duration / steps)
    return () => clearInterval(t)
  }, [inView, target])

  const display = count >= 1000 ? count.toLocaleString('en-IN') : count

  return (
    <span ref={ref}>
      {prefix}{display}{suffix}
    </span>
  )
}

// ─── Stars ───────────────────────────────────────────────────────────────────

function Stars({ count }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < count ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 dark:text-zinc-600'}`}
        />
      ))}
    </span>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Landing() {
  const [heroIdx, setHeroIdx] = useState(0)
  const [activeTab, setActiveTab] = useState('buyers')

  // Hero carousel auto-play
  useEffect(() => {
    const id = setInterval(() => setHeroIdx(i => (i + 1) % HERO_IMAGES.length), 3000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0f0f] text-zinc-800 dark:text-zinc-200">
      <Navbar />

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 1 — HERO                                       */}
      {/* ══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-white dark:bg-[#0f0f0f]">
        {/* Radial orange glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-brand-500/10 blur-3xl" />
          <div className="absolute top-10 right-0 w-[400px] h-[400px] rounded-full bg-brand-500/8 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24 flex flex-col md:flex-row items-center gap-12">
          {/* Left: Text */}
          <div className="flex-1 text-center md:text-left">
            <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible">
              <span className="inline-block bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
                🇮🇳 India's #1 B2B Wholesale Marketplace
              </span>
            </motion.div>

            <motion.h1
              custom={1}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="text-5xl md:text-6xl xl:text-7xl font-extrabold leading-tight mb-6"
            >
              <span className="text-zinc-900 dark:text-white block">India ka</span>
              <span className="block bg-gradient-to-r from-brand-500 to-brand-600 bg-clip-text text-transparent">
                Wholesale Bazaar
              </span>
            </motion.h1>

            <motion.p
              custom={2}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="text-lg text-zinc-500 dark:text-zinc-400 max-w-lg mx-auto md:mx-0 mb-8 leading-relaxed"
            >
              Connect with verified suppliers across India. Buy in bulk, save more.
              10,000+ products from 500+ verified sellers.
            </motion.p>

            <motion.div
              custom={3}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-10"
            >
              <Link
                to="/register?role=buyer"
                className="btn-primary flex items-center gap-2 text-base"
              >
                Start Buying <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/register?role=seller" className="btn-secondary text-base">
                Become a Supplier
              </Link>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              custom={4}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="flex flex-wrap gap-3 justify-center md:justify-start"
            >
              {[
                '✅ GST Verified Sellers',
                '📦 Bulk Orders',
                '🔒 Secure Payments',
                '🚚 Pan-India Delivery',
              ].map(badge => (
                <span
                  key={badge}
                  className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-3 py-1.5 rounded-full font-medium"
                >
                  {badge}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Right: Carousel */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex-1 w-full max-w-md relative"
          >
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-zinc-200 dark:ring-zinc-700">
              <AnimatePresence mode="wait">
                <motion.img
                  key={heroIdx}
                  src={HERO_IMAGES[heroIdx].url}
                  alt={HERO_IMAGES[heroIdx].alt}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </AnimatePresence>
              {/* Dots */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5">
                {HERO_IMAGES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setHeroIdx(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === heroIdx ? 'w-6 bg-brand-500' : 'w-1.5 bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 2 — LIVE STATS BAR                             */}
      {/* ══════════════════════════════════════════════════════ */}
      <section className="bg-gradient-to-r from-brand-500 to-brand-600 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-white text-center">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label || s.suffix}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.45 }}
              >
                <div className="text-3xl md:text-4xl font-extrabold">
                  <Counter target={s.value} prefix={s.prefix} suffix={s.suffix} />
                </div>
                {s.label && <div className="text-white/80 text-sm mt-1 font-medium">{s.label}</div>}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 3 — CATEGORIES GRID                           */}
      {/* ══════════════════════════════════════════════════════ */}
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
              <Link
                to={`/catalogue`}
                className="group relative block rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800 hover:border-brand-500 dark:hover:border-brand-500 hover:shadow-lg hover:shadow-brand-500/10 transition-all duration-300"
              >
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
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 4 — FEATURED PRODUCTS                          */}
      {/* ══════════════════════════════════════════════════════ */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading>Featured Products</SectionHeading>
          {/* Horizontal scroll on mobile, grid on desktop */}
          <div className="flex md:grid md:grid-cols-4 gap-4 overflow-x-auto md:overflow-visible pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0">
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
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 left-2 bg-brand-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                    {p.category}
                  </span>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-zinc-900 dark:text-white text-sm leading-snug mb-2 line-clamp-2">
                    {p.name}
                  </h3>
                  <div className="text-brand-500 font-bold text-lg">
                    {p.price}<span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal"> / {p.unit}</span>
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    Min. {p.moq} units
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <Store className="w-3 h-3 shrink-0" />
                    <span className="truncate">{p.seller}, {p.city}</span>
                  </div>
                  <div className="flex gap-2 mt-4 mt-auto">
                    <Link
                      to={`/catalogue`}
                      className="flex-1 text-center text-xs font-semibold py-2 rounded-xl border border-brand-500 text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3 h-3" /> View
                    </Link>
                    <button className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:border-brand-500 hover:text-brand-500 transition">
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 5 — HOW IT WORKS                              */}
      {/* ══════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <SectionHeading>How BharatBazaar Works</SectionHeading>

        {/* Tabs */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex bg-zinc-100 dark:bg-zinc-800 rounded-xl p-1">
            {[
              { id: 'buyers', label: '🛒 For Buyers' },
              { id: 'sellers', label: '🏪 For Sellers' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-zinc-900 text-brand-500 shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="relative"
          >
            {/* Connector line */}
            <div className="hidden md:block absolute top-8 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-brand-200 via-brand-400 to-brand-200 dark:from-brand-900 dark:via-brand-600 dark:to-brand-900" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {(activeTab === 'buyers' ? BUYER_STEPS : SELLER_STEPS).map((step, i) => (
                <div key={step.title} className="relative flex flex-col items-center text-center">
                  <div className="relative z-10 w-16 h-16 rounded-2xl bg-white dark:bg-zinc-900 border-2 border-brand-400 flex items-center justify-center text-2xl shadow-md mb-4">
                    {step.icon}
                    <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-brand-500 text-white text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="font-bold text-zinc-900 dark:text-white mb-1">{step.title}</h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 6 — WHY CHOOSE US                             */}
      {/* ══════════════════════════════════════════════════════ */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading>Why Businesses Choose BharatBazaar</SectionHeading>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {WHY_FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-700 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 mb-4">
                  {f.icon}
                </div>
                <h3 className="font-bold text-zinc-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 7 — FEATURED SELLERS                          */}
      {/* ══════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <SectionHeading>Top Verified Suppliers</SectionHeading>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:overflow-visible">
          {SELLERS.map((seller, i) => (
            <motion.div
              key={seller.name}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="shrink-0 w-64 md:w-auto bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-5 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-700 transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={seller.img}
                  alt={seller.name}
                  className="w-12 h-12 rounded-xl object-cover border border-zinc-100 dark:border-zinc-700"
                />
                <div>
                  <div className="font-bold text-zinc-900 dark:text-white text-sm">{seller.name}</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {seller.city}
                  </div>
                </div>
              </div>
              <div className="text-xs text-brand-600 dark:text-brand-400 font-semibold bg-brand-50 dark:bg-brand-900/20 px-2 py-1 rounded-full inline-block mb-3">
                {seller.category}
              </div>
              <div className="flex items-center justify-between">
                <Stars count={seller.rating} />
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{seller.orders} orders</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 8 — TESTIMONIALS                              */}
      {/* ══════════════════════════════════════════════════════ */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading>What Our Customers Say</SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 flex flex-col"
              >
                <Stars count={t.rating} />
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mt-4 mb-6 flex-1">
                  "{t.quote}"
                </p>
                <div>
                  <div className="font-bold text-zinc-900 dark:text-white">{t.name}</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {t.role} · {t.city}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 9 — INDIA COVERAGE BANNER                     */}
      {/* ══════════════════════════════════════════════════════ */}
      <section className="bg-gradient-to-r from-brand-500 to-brand-600 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-white">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-2xl md:text-3xl font-extrabold mb-6"
          >
            Serving Businesses Across All 28 States
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex flex-wrap justify-center gap-2"
          >
            {STATES.map(state => (
              <span
                key={state}
                className="text-sm bg-white/20 hover:bg-white/30 transition px-3 py-1.5 rounded-full font-medium"
              >
                {state}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* SECTION 10 — CTA BANNER                               */}
      {/* ══════════════════════════════════════════════════════ */}
      <section className="bg-zinc-950 dark:bg-[#0a0a0a] py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-5xl font-extrabold text-brand-500 mb-4"
          >
            Ready to Grow Your Business?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-zinc-400 text-lg mb-12"
          >
            Join 50,000+ businesses already buying and selling on BharatBazaar
          </motion.p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: <ShoppingBag className="w-8 h-8" />,
                label: 'I want to BUY wholesale',
                desc: 'Browse 10,000+ products from verified Indian suppliers',
                href: '/register?role=buyer',
                primary: true,
              },
              {
                icon: <Store className="w-8 h-8" />,
                label: 'I want to SELL wholesale',
                desc: 'Reach 50,000+ buyers across India. List free today.',
                href: '/register?role=seller',
                primary: false,
              },
            ].map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.45 }}
              >
                <Link
                  to={card.href}
                  className={`group block p-8 rounded-2xl border transition-all duration-300 ${
                    card.primary
                      ? 'bg-brand-500 border-brand-400 hover:bg-brand-600 text-white'
                      : 'bg-zinc-900 border-zinc-700 hover:border-brand-500 text-white'
                  }`}
                >
                  <div className={`inline-flex p-3 rounded-xl mb-4 ${card.primary ? 'bg-white/20' : 'bg-brand-500/20 text-brand-400'}`}>
                    {card.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{card.label}</h3>
                  <p className={`text-sm mb-5 ${card.primary ? 'text-white/80' : 'text-zinc-400'}`}>{card.desc}</p>
                  <span className={`inline-flex items-center gap-1 text-sm font-semibold ${card.primary ? 'text-white' : 'text-brand-400'}`}>
                    Get Started <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════ */}
      {/* FOOTER                                                 */}
      {/* ══════════════════════════════════════════════════════ */}
      <footer className="bg-zinc-950 dark:bg-[#0a0a0a] border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 mb-10">
            {/* Col 1: Brand */}
            <div>
              <Link to="/" className="flex items-center gap-2 font-extrabold text-xl mb-3">
                <span>🇮🇳</span>
                <span className="text-white">Bharat<span className="text-brand-500">Bazaar</span></span>
              </Link>
              <p className="text-sm text-zinc-400 mb-5 leading-relaxed">
                India's trusted B2B wholesale marketplace connecting buyers and verified suppliers across the nation.
              </p>
              <div className="flex gap-3">
                {[
                  { icon: <Instagram className="w-4 h-4" />, label: 'Instagram' },
                  { icon: <Linkedin className="w-4 h-4" />, label: 'LinkedIn' },
                  { icon: <Twitter className="w-4 h-4" />, label: 'Twitter' },
                  { icon: <MessageCircle className="w-4 h-4" />, label: 'WhatsApp' },
                ].map(s => (
                  <button
                    key={s.label}
                    aria-label={s.label}
                    className="w-9 h-9 rounded-xl bg-zinc-800 hover:bg-brand-500 text-zinc-400 hover:text-white transition flex items-center justify-center"
                  >
                    {s.icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Col 2: Quick Links */}
            <div>
              <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Home', href: '/' },
                  { label: 'Categories', href: '/catalogue' },
                  { label: 'About Us', href: '/about' },
                  { label: 'Blog', href: '/blog' },
                  { label: 'Contact', href: '/contact' },
                ].map(l => (
                  <li key={l.label}>
                    <Link to={l.href} className="text-sm text-zinc-400 hover:text-brand-400 transition">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: For Sellers */}
            <div>
              <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">For Sellers</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Register as Supplier', href: '/register?role=seller' },
                  { label: 'Seller Dashboard', href: '/seller' },
                  { label: 'Pricing & Plans', href: '/pricing' },
                  { label: 'FAQs', href: '/faq' },
                ].map(l => (
                  <li key={l.label}>
                    <Link to={l.href} className="text-sm text-zinc-400 hover:text-brand-400 transition">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4: Contact */}
            <div>
              <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Contact Us</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-sm text-zinc-400">
                  <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                  New Delhi, India
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-400">
                  <Phone className="w-4 h-4 text-brand-500 shrink-0" />
                  +91 98765 43210
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-400">
                  <Mail className="w-4 h-4 text-brand-500 shrink-0" />
                  hello@bharatbazaar.in
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-zinc-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
            <span>© 2026 BharatBazaar. Made with ❤️ in India</span>
            <span>GST: 07AAAAA0000A1Z5</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
