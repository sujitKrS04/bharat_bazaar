import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Star, MapPin, MessageSquare, ArrowRight } from 'lucide-react'
import Navbar from '../components/layout/Navbar'

const SELLERS_DATA = [
  {
    name: 'Delhi Fab House',
    city: 'Surat',
    category: 'Textiles',
    orders: '12,400',
    rating: 4.8,
    description: 'Premium cotton and synthetic fabrics supplier',
    img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200'
  },
  {
    name: 'TechBulk India',
    city: 'Mumbai',
    category: 'Electronics',
    orders: '8,200',
    rating: 4.9,
    description: 'Wholesale electronics and gadgets distributor',
    img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200'
  },
  {
    name: 'Spice Garden Exports',
    city: 'Guntur',
    category: 'Spices & Agro',
    orders: '9,700',
    rating: 5,
    description: 'Pure organic spices and agricultural products',
    img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=200'
  },
  {
    name: 'Kirana Wholesale Co',
    city: 'Bangalore',
    category: 'FMCG',
    orders: '15,300',
    rating: 4.7,
    description: 'Food and grocery wholesale distributor',
    img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200'
  },
  {
    name: 'Safeware Industries',
    city: 'Pune',
    category: 'Industrial',
    orders: '5,600',
    rating: 4.6,
    description: 'Safety equipment and industrial supplies',
    img: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=200'
  },
  {
    name: 'HomeStyle Wholesale',
    city: 'Ahmedabad',
    category: 'Furniture',
    orders: '7,800',
    rating: 4.9,
    description: 'Furniture and home decor wholesale supplier',
    img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'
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

function Stars({ count }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < Math.floor(count) ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 dark:text-zinc-600'}`}
        />
      ))}
    </span>
  )
}

export default function Sellers() {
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
            Verified Sellers & Suppliers
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg text-white/80 max-w-2xl mx-auto"
          >
            Connect with India's most trusted wholesale suppliers and bulk product distributors
          </motion.p>
        </div>
      </section>

      {/* Sellers Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <SectionHeading>Browse Our Top Suppliers</SectionHeading>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {SELLERS_DATA.map((seller, i) => (
            <motion.div
              key={seller.name}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 overflow-hidden hover:shadow-lg hover:border-brand-200 dark:hover:border-brand-700 transition-all duration-300 flex flex-col"
            >
              {/* Header with image and category */}
              <div className="relative h-32 overflow-hidden bg-gradient-to-br from-brand-100 to-brand-50 dark:from-brand-900/20 dark:to-brand-900/10">
                <img
                  src={seller.img}
                  alt={seller.name}
                  className="w-full h-full object-cover opacity-50"
                />
              </div>

              {/* Content */}
              <div className="p-6 flex flex-col flex-1">
                <div className="mb-3">
                  <h3 className="font-bold text-zinc-900 dark:text-white text-lg mb-1">{seller.name}</h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">{seller.description}</p>
                </div>

                {/* Category badge */}
                <div className="mb-4">
                  <span className="inline-block bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-xs font-semibold px-3 py-1 rounded-full">
                    {seller.category}
                  </span>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 mb-4 pb-4 border-b border-zinc-100 dark:border-zinc-800 text-sm">
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400 text-xs">Rating</div>
                    <Stars count={seller.rating} />
                  </div>
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400 text-xs">Completed Orders</div>
                    <div className="font-bold text-zinc-900 dark:text-white">{seller.orders}</div>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                  <MapPin className="w-4 h-4 text-brand-500 shrink-0" />
                  <span>{seller.city}</span>
                </div>

                {/* CTA Button */}
                <button className="mt-auto w-full bg-brand-500 hover:bg-brand-600 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Contact Seller
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-brand-500 to-brand-600 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center text-white">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-extrabold mb-4"
          >
            Want to Sell on BharatBazaar?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg text-white/80 mb-8"
          >
            Join 500+ verified suppliers and reach 50,000+ buyers across India
          </motion.p>
          <Link
            to="/register?role=seller"
            className="inline-flex items-center gap-2 bg-white text-brand-600 font-semibold py-3 px-8 rounded-xl hover:bg-white/90 transition-colors"
          >
            Register as Seller <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
