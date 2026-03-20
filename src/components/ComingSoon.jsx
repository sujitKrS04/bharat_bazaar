import { Construction } from 'lucide-react'

export default function ComingSoon({ title = 'Coming Soon' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-14 h-14 rounded-2xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center mb-4">
        <Construction className="w-7 h-7 text-brand-500" />
      </div>
      <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{title}</h2>
      <p className="text-sm text-zinc-400 dark:text-zinc-500">This section is under construction.</p>
    </div>
  )
}
