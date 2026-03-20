import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Calendar, User, ArrowRight, Search } from 'lucide-react'
import Navbar from '../components/layout/Navbar'

const BLOG_POSTS = [
  {
    id: 1,
    title: 'How to Find the Best Wholesale Suppliers in India',
    excerpt: 'A comprehensive guide to sourcing quality products at wholesale prices from verified Indian manufacturers.',
    category: 'Buyer Guide',
    author: 'Priya Sharma',
    date: '2026-03-15',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600',
    readTime: '5 min read',
  },
  {
    id: 2,
    title: 'Maximizing Profits with Bulk Orders',
    excerpt: 'Learn strategies to negotiate better prices, optimize MOQ, and increase your profit margins on bulk purchases.',
    category: 'Business Tips',
    author: 'Rajesh Kumar',
    date: '2026-03-10',
    image: 'https://images.unsplash.com/photo-1460925895917-adf4198c838d?w=600',
    readTime: '7 min read',
  },
  {
    id: 3,
    title: 'Why GST Verification Matters for B2B Trading',
    excerpt: 'Understanding GST verification and why buying from verified sellers protects your business legally and financially.',
    category: 'Compliance',
    author: 'Anita Desai',
    date: '2026-03-05',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600',
    readTime: '6 min read',
  },
  {
    id: 4,
    title: 'Getting Started as a Wholesale Seller',
    excerpt: 'Step-by-step guide for sellers to list products, manage inventory, and scale their wholesale business online.',
    category: 'Seller Guide',
    author: 'Vikram Patel',
    date: '2026-02-28',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600',
    readTime: '8 min read',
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

export default function Blog() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0f0f]">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-r from-brand-500 to-brand-600 py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center text-white">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-extrabold mb-4"
          >
            BharatBazaar Blog
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg text-white/80 max-w-2xl mx-auto mb-8"
          >
            Expert insights, tips, and guides for wholesale trading in India
          </motion.p>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-md mx-auto"
          >
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-xl px-4 py-2.5">
              <Search className="w-5 h-5 text-white/60" />
              <input
                type="text"
                placeholder="Search articles..."
                className="flex-1 bg-transparent text-white placeholder-white/60 outline-none"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid md:grid-cols-2 gap-8">
          {BLOG_POSTS.map((post, i) => (
            <motion.article
              key={post.id}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="group bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 overflow-hidden hover:shadow-lg hover:border-brand-200 dark:hover:border-brand-700 transition-all"
            >
              {/* Image */}
              <div className="relative h-56 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 bg-brand-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  {post.category}
                </span>
              </div>

              {/* Content */}
              <div className="p-6 flex flex-col h-full">
                <h3 className="font-bold text-zinc-900 dark:text-white text-lg mb-2 leading-snug line-clamp-2 group-hover:text-brand-500 transition">
                  {post.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4 line-clamp-2">
                  {post.excerpt}
                </p>

                {/* Meta */}
                <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-500 mb-4 mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" /> {post.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {new Date(post.date).toLocaleDateString('en-IN')}
                  </span>
                  <span>{post.readTime}</span>
                </div>

                {/* CTA */}
                <button className="text-brand-500 font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
                  Read More <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-extrabold text-zinc-900 dark:text-white mb-4"
          >
            Get Our Weekly Updates
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-zinc-600 dark:text-zinc-400 mb-6"
          >
            Subscribe to receive tips, trends, and insights about wholesale trading
          </motion.p>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-brand-500 transition"
            />
            <button className="bg-brand-500 hover:bg-brand-600 text-white font-semibold px-6 py-3 rounded-xl transition">
              Subscribe
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
