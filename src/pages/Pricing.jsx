import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Check, ArrowRight } from 'lucide-react'
import Navbar from '../components/layout/Navbar'

const PRICING_PLANS = [
  {
    name: 'Starter',
    description: 'For small retailers',
    price: 'Free',
    period: 'Forever',
    features: [
      'Browse all categories',
      'View product details',
      'Connect with sellers',
      'Place bulk orders',
      'Email support',
      'Limited saved items',
    ],
    cta: 'Get Started',
    highlighted: false,
  },
  {
    name: 'Professional',
    description: 'For growing businesses',
    price: '₹999',
    period: 'per month',
    features: [
      'Everything in Starter',
      'Advanced search filters',
      'Price history & analytics',
      'Bulk order discounts',
      'Priority support',
      'Unlimited saved items',
      'Custom quotes',
      'Monthly insights report',
    ],
    cta: 'Start Free Trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    description: 'For large wholesalers',
    price: 'Custom',
    period: 'contact for pricing',
    features: [
      'Everything in Professional',
      'API access',
      'Dedicated account manager',
      'Custom integrations',
      'White-label options',
      'Advanced reporting',
      'Custom contracts',
      '24/7 phone support',
    ],
    cta: 'Contact Sales',
    highlighted: false,
  },
]

const SELLER_PRICING = [
  {
    name: 'Basic Seller',
    description: 'Start selling today',
    price: 'Free',
    period: '+ 2% commission',
    features: [
      'List up to 100 products',
      'Basic seller dashboard',
      'Order management',
      'Customer messaging',
      'Email support',
      'Commission on sales',
    ],
    cta: 'Register as Seller',
    highlighted: false,
  },
  {
    name: 'Premium Seller',
    description: 'Grow your business',
    price: '₹4,999',
    period: 'per month',
    features: [
      'Everything in Basic',
      'Unlimited products',
      'Advanced analytics',
      'Bulk discount management',
      'Priority customer support',
      '1% commission on sales',
      'Marketing tools',
      'Seller badge',
    ],
    cta: 'Upgrade to Premium',
    highlighted: true,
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

function PricingCard({ plan, i, isSeller = false }) {
  return (
    <motion.div
      custom={i}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      className={`rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col ${
        plan.highlighted
          ? 'border-brand-500 bg-gradient-to-b from-brand-50 to-white dark:from-brand-900/20 dark:to-zinc-900 shadow-xl scale-105 md:scale-100'
          : 'border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:shadow-lg hover:border-brand-200 dark:hover:border-brand-700'
      }`}
    >
      {plan.highlighted && (
        <div className="bg-brand-500 text-white text-xs font-bold px-4 py-2 text-center">
          ⭐ MOST POPULAR
        </div>
      )}

      <div className="p-6 flex-1 flex flex-col">
        <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-1">{plan.name}</h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">{plan.description}</p>

        {/* Price */}
        <div className="mb-6">
          <div className="text-4xl font-bold text-zinc-900 dark:text-white">{plan.price}</div>
          <div className="text-sm text-zinc-600 dark:text-zinc-400">{plan.period}</div>
        </div>

        {/* Features */}
        <ul className="space-y-3 mb-8 flex-1">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-3">
              <Check className={`w-5 h-5 shrink-0 mt-0.5 ${
                plan.highlighted ? 'text-brand-500' : 'text-zinc-400 dark:text-zinc-600'
              }`} />
              <span className="text-sm text-zinc-700 dark:text-zinc-300">{feature}</span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Link
          to={isSeller ? "/register?role=seller" : "/register?role=buyer"}
          className={`w-full py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2 ${
            plan.highlighted
              ? 'bg-brand-500 hover:bg-brand-600 text-white'
              : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white'
          }`}
        >
          {plan.cta} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  )
}

export default function Pricing() {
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
            Simple, Transparent Pricing
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg text-white/80 max-w-2xl mx-auto"
          >
            Choose the perfect plan for your business. No hidden fees.
          </motion.p>
        </div>
      </section>

      {/* Buyer Pricing */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <SectionHeading>Buyer Plans</SectionHeading>
        <div className="grid md:grid-cols-3 gap-6">
          {PRICING_PLANS.map((plan, i) => (
            <PricingCard key={plan.name} plan={plan} i={i} isSeller={false} />
          ))}
        </div>
      </section>

      {/* Seller Pricing */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading>Seller Plans</SectionHeading>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {SELLER_PRICING.map((plan, i) => (
              <PricingCard key={plan.name} plan={plan} i={i} isSeller={true} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
        <SectionHeading>Pricing FAQs</SectionHeading>
        <div className="space-y-4">
          {[
            {
              q: 'Can I change my plan anytime?',
              a: 'Yes, you can upgrade or downgrade your plan anytime. Changes take effect immediately.',
            },
            {
              q: 'Is there a setup fee?',
              a: 'No, there are no setup fees or hidden charges. You only pay for the plan you choose.',
            },
            {
              q: 'What payment methods do you accept?',
              a: 'We accept all major credit cards, debit cards, UPI, and net banking across India.',
            },
            {
              q: 'Do you offer refunds?',
              a: 'Yes, we offer a 7-day money-back guarantee if you\'re not satisfied.',
            },
          ].map((faq, i) => (
            <motion.div
              key={faq.q}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6"
            >
              <h3 className="font-bold text-zinc-900 dark:text-white mb-2">{faq.q}</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-sm">{faq.a}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-brand-500 to-brand-600 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center text-white">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-extrabold mb-4"
          >
            Ready to Get Started?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg text-white/80 mb-8"
          >
            Join thousands of businesses already using BharatBazaar
          </motion.p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register?role=buyer"
              className="inline-flex items-center justify-center gap-2 bg-white text-brand-600 font-semibold py-3 px-8 rounded-xl hover:bg-white/90 transition"
            >
              Start as Buyer <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register?role=seller"
              className="inline-flex items-center justify-center gap-2 bg-white/20 text-white font-semibold py-3 px-8 rounded-xl hover:bg-white/30 transition border border-white/30"
            >
              Start as Seller <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
