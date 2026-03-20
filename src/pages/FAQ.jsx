import { useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { ChevronDown, Search } from 'lucide-react'
import Navbar from '../components/layout/Navbar'

const FAQS = [
  {
    category: 'Getting Started',
    questions: [
      {
        q: 'How do I register on BharatBazaar?',
        a: 'Click on "Register" on the homepage. Choose whether you want to register as a Buyer or Seller, fill in your details, and verify your email. Sellers will need to provide GST details for verification.',
      },
      {
        q: 'Is registration free?',
        a: 'Yes, registration is completely free. You can browse our catalogue and connect with sellers at no cost. Premium features are optional and paid.',
      },
      {
        q: 'Do I need GST to buy wholesale?',
        a: 'No, you don\'t need GST to buy wholesale products. However, having a GST number helps with invoicing and tax compliance.',
      },
    ],
  },
  {
    category: 'For Buyers',
    questions: [
      {
        q: 'How do I search for products?',
        a: 'Use the search bar or browse by categories. You can filter by price, MOQ, location, and seller ratings to find exactly what you need.',
      },
      {
        q: 'What is MOQ?',
        a: 'MOQ stands for Minimum Order Quantity. It\'s the smallest quantity you must order from a seller. Different sellers have different MOQs based on their product.',
      },
      {
        q: 'Can I place a smaller order than the MOQ?',
        a: 'Sometimes yes, but it usually isn\'t possible. However, you can contact the seller directly to negotiate a lower MOQ.',
      },
      {
        q: 'How secure are the payments?',
        a: 'All payments are secured using Supabase\'s encrypted payment gateway. We never store your card details. Escrow-based payments protect both buyers and sellers.',
      },
      {
        q: 'How long does delivery take?',
        a: 'Most orders are dispatched within 48 hours. Delivery time varies by location (2-7 days for pan-India shipping). You\'ll get real-time tracking.',
      },
      {
        q: 'What\'s your return policy?',
        a: 'We offer a refund guarantee if the order isn\'t delivered as promised or the product quality is not as described. Contact our support team for claims.',
      },
    ],
  },
  {
    category: 'For Sellers',
    questions: [
      {
        q: 'How do I list products?',
        a: 'Once your seller account is approved, go to your Dashboard → Add Product. Fill in product details, upload images, set pricing and MOQ, then publish.',
      },
      {
        q: 'How long does seller approval take?',
        a: 'Usually 24 hours. We verify your GST details and check your business information. You\'ll receive an email update on your approval status.',
      },
      {
        q: 'What commission does BharatBazaar charge?',
        a: 'Basic Sellers: 2% commission on sales. Premium Sellers: 1% commission on sales. These are the only charges.',
      },
      {
        q: 'How do I manage orders?',
        a: 'All orders appear in your Dashboard. You can view order details, print invoices, and manage shipments from the Orders section.',
      },
      {
        q: 'How do I get paid?',
        a: 'Payments are settled to your bank account within 5-7 business days after the order is delivered. No hidden fees.',
      },
      {
        q: 'Can I edit or delete product listings?',
        a: 'Yes, you can edit product details anytime from your Products section. You can also mark products as inactive to temporarily stop selling.',
      },
    ],
  },
  {
    category: 'Account & Support',
    questions: [
      {
        q: 'How do I change my password?',
        a: 'Go to Account Settings, click on "Security" and then "Change Password". You\'ll need your current password to set a new one.',
      },
      {
        q: 'Can I use the same email for multiple accounts?',
        a: 'No, each email address can only be used for one BharatBazaar account. Use a different email if you want separate accounts.',
      },
      {
        q: 'How do I delete my account?',
        a: 'Go to Account Settings → Account Info → Delete Account. Note: This action is permanent and cannot be undone.',
      },
      {
        q: 'How can I contact customer support?',
        a: 'You can reach us via email (hello@bharatbazaar.in), phone (+91 98765 43210), or WhatsApp. Response time is usually within 24 hours.',
      },
      {
        q: 'Do you have a guide for using the platform?',
        a: 'Yes, check our Blog section for detailed guides on buying wholesale, selling products, and maximizing profits.',
      },
    ],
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

function FAQItem({ item, i }) {
  const [open, setOpen] = useState(false)
  return (
    <motion.div
      custom={i}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 overflow-hidden hover:border-brand-200 dark:hover:border-brand-700 transition-all"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-6 py-4 flex items-start justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition"
      >
        <h3 className="font-semibold text-zinc-900 dark:text-white text-left text-base leading-snug">
          {item.q}
        </h3>
        <ChevronDown
          className={`w-5 h-5 text-zinc-400 shrink-0 mt-0.5 transition-transform duration-300 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-zinc-100 dark:border-zinc-800"
          >
            <p className="px-6 py-4 text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function FAQ() {
  const [search, setSearch] = useState('')

  const filteredFaqs = FAQS.map(cat => ({
    ...cat,
    questions: cat.questions.filter(
      q => q.q.toLowerCase().includes(search.toLowerCase()) ||
        q.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(cat => cat.questions.length > 0)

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
            Frequently Asked Questions
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg text-white/80 max-w-2xl mx-auto mb-8"
          >
            Find answers to common questions about using BharatBazaar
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
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search FAQs..."
                className="flex-1 bg-transparent text-white placeholder-white/60 outline-none"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQs */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((category, catIdx) => (
            <div key={category.category} className="mb-12">
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-6">
                {category.category}
              </h2>
              <div className="space-y-3">
                {category.questions.map((item, i) => (
                  <FAQItem key={item.q} item={item} i={i} />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-zinc-600 dark:text-zinc-400 text-lg">
              No FAQs found matching "{search}"
            </p>
          </div>
        )}
      </section>

      {/* Contact CTA */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-extrabold text-zinc-900 dark:text-white mb-4"
          >
            Didn't Find Your Answer?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-zinc-600 dark:text-zinc-400 mb-8"
          >
            Our support team is here to help. Get in touch with us anytime.
          </motion.p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 px-8 rounded-xl transition"
          >
            Contact Us →
          </a>
        </div>
      </section>
    </div>
  )
}
