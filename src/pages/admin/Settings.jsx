import { useState, useEffect } from 'react'
import { Save, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'

const DEFAULTS = {
  platformName: 'BharatBazaar',
  commissionRate: '2.5',
  contactEmail: 'admin@bharatbazaar.in',
  maxImagesPerProduct: '5',
  maintenanceMode: false,
}

const STORAGE_KEY = 'bharatbazaar_admin_settings'

export default function AdminSettings() {
  const [settings, setSettings] = useState(DEFAULTS)
  const [saved, setSaved] = useState(true)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setSettings({ ...DEFAULTS, ...JSON.parse(stored) })
    } catch {}
  }, [])

  function set(key, value) {
    setSettings(prev => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      setSaved(true)
      toast.success('✅ Settings saved successfully!')
    } catch {
      toast.error('❌ Failed to save settings')
    }
  }

  function resetDefaults() {
    setSettings(DEFAULTS)
    setSaved(false)
    toast('ℹ️ Defaults loaded. Click Save to apply.', { duration: 3000, style: { background: '#f97316', color: '#fff' } })
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Platform Settings</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Configure BharatBazaar platform settings</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={resetDefaults} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            onClick={saveSettings}
            disabled={saved}
            className="flex items-center gap-2 btn-primary text-sm px-4 py-2.5 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saved ? 'Saved' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* General settings */}
      <div className="card p-6 space-y-5">
        <h2 className="font-semibold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-3">
          General
        </h2>

        <div className="space-y-1">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Platform Name</label>
          <input
            className="input"
            value={settings.platformName}
            onChange={e => set('platformName', e.target.value)}
          />
          <p className="text-xs text-zinc-400">The name displayed across the platform</p>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Contact Email</label>
          <input
            type="email"
            className="input"
            value={settings.contactEmail}
            onChange={e => set('contactEmail', e.target.value)}
          />
          <p className="text-xs text-zinc-400">Support email shown to users</p>
        </div>
      </div>

      {/* Commerce settings */}
      <div className="card p-6 space-y-5">
        <h2 className="font-semibold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-3">
          Commerce
        </h2>

        <div className="space-y-1">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Commission Rate (%)
          </label>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              className="input pr-10"
              value={settings.commissionRate}
              onChange={e => set('commissionRate', e.target.value)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">%</span>
          </div>
          <p className="text-xs text-zinc-400">Platform commission on each transaction</p>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Max Images Per Product
          </label>
          <input
            type="number"
            min="1"
            max="10"
            className="input"
            value={settings.maxImagesPerProduct}
            onChange={e => set('maxImagesPerProduct', e.target.value)}
          />
          <p className="text-xs text-zinc-400">Maximum number of images a seller can upload per product</p>
        </div>
      </div>

      {/* Maintenance mode */}
      <div className="card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold text-zinc-900 dark:text-white">Maintenance Mode</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              When enabled, the platform shows a maintenance page to regular users. Admin access is unaffected.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.maintenanceMode}
            onClick={() => set('maintenanceMode', !settings.maintenanceMode)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 ${
              settings.maintenanceMode ? 'bg-red-500' : 'bg-zinc-300 dark:bg-zinc-600'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                settings.maintenanceMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
        {settings.maintenanceMode && (
          <div className="mt-4 px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
            <p className="text-sm text-red-700 dark:text-red-400 font-medium">
              ⚠️ Maintenance mode is ON. Regular users cannot access the platform.
            </p>
          </div>
        )}
      </div>

      {/* Save reminder */}
      {!saved && (
        <div className="fixed bottom-6 right-6 z-40">
          <div className="flex items-center gap-3 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 shadow-lg">
            <span className="text-sm text-zinc-600 dark:text-zinc-300">You have unsaved changes</span>
            <button onClick={saveSettings} className="btn-primary text-sm px-4 py-2">
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
