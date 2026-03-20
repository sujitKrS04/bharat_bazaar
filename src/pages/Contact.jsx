import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Mail, Phone, MapPin, Clock, Send, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../components/layout/Navbar'

const CONTACT_INFO = [
  {
    icon: <MapPin className="w-6 h-6" />,
    label: 'Address',
    value: 'New Delhi, India',
    desc: 'Check our office location',
  },
  {
    icon: <Phone className="w-6 h-6" />,
    label: 'Phone',
    value: '+91 98765 43210',
    desc: 'Available 9 AM - 6 PM IST',
  },
  {
    icon: <Mail className="w-6 h-6" />,
    label: 'Email',
    value: 'hello@bharatbazaar.in',
    desc: 'Response within 24 hours',
  },
  {
    icon: <MessageSquare className="w-6 h-6" />,
    label: 'WhatsApp',
    value: '+91 98765 43210',
    desc: 'Chat with support team',
  },
]

const BUSINESS_HOURS = [
  { day: 'Monday - Friday', time: '9:00 AM - 6:00 PM IST' },
  { day: 'Saturday', time: '10:00 AM - 4:00 PM IST' },
  { day: 'Sunday & Holidays', time: 'Closed' },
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

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '', phone: '' })
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill all fields')
      return
    }
    setSending(true)
    // Simulate sending
    setTimeout(() => {
      toast.success('Message sent! We\'ll reply soon.')
      setForm({ name: '', email: '', message: '', phone: '' })
      setSending(false)
    }, 1000)
  }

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
            Get in Touch
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg text-white/80 max-w-2xl mx-auto"
          >
            Have questions? We're here to help. Contact our team anytime.
          </motion.p>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-brand-500 transition"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-brand-500 transition"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-brand-500 transition"
                  placeholder="+91 98765 43210"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Message *
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows="5"
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-brand-500 transition resize-none"
                  placeholder="How can we help you?"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="w-full bg-brand-500 hover:bg-brand-600 disabled:op disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-8">Contact Information</h2>

            {/* Contact Items */}
            <div className="space-y-6 mb-10">
              {CONTACT_INFO.map((item, i) => (
                <div key={item.label} className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-zinc-900 dark:text-white">{item.label}</h3>
                    <p className="text-brand-600 dark:text-brand-400 font-semibold">{item.value}</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Business Hours */}
            <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6">
              <h3 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-brand-500" /> Business Hours
              </h3>
              <ul className="space-y-2">
                {BUSINESS_HOURS.map((item) => (
                  <li key={item.day} className="flex justify-between text-sm">
                    <span className="text-zinc-600 dark:text-zinc-400">{item.day}</span>
                    <span className="font-semibold text-zinc-900 dark:text-white">{item.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <SectionHeading>Frequently Asked Questions</SectionHeading>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-8">
            Check our FAQ page for quick answers to common questions
          </p>
          <a
            href="/faq"
            className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 px-8 rounded-xl transition"
          >
            Browse FAQs →
          </a>
        </div>
      </section>
    </div>
  )
}
