// Decorative left panel used on auth pages
export default function AuthBrandPanel() {
  return (
    <div className="hidden lg:flex flex-col justify-between h-full bg-gradient-to-br from-brand-600 via-brand-500 to-brand-400 p-10 relative overflow-hidden">
      {/* India map SVG pattern — decorative */}
      <svg
        className="absolute inset-0 w-full h-full opacity-10"
        viewBox="0 0 500 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M240 40 L270 60 L300 55 L320 80 L310 110 L330 130 L325 160
             L345 175 L360 200 L350 230 L370 260 L365 290 L380 310
             L370 340 L355 370 L335 400 L310 430 L285 460 L260 490
             L245 520 L240 540 L235 520 L220 490 L195 460 L170 430
             L145 400 L125 370 L110 340 L100 310 L115 290 L110 260
             L125 230 L115 200 L130 175 L150 160 L145 130 L165 110
             L160 80 L180 55 L210 60 Z"
          fill="white"
          stroke="white"
          strokeWidth="2"
        />
        {/* Kashmir */}
        <path
          d="M240 40 L255 25 L275 20 L295 30 L300 55 L270 60 Z"
          fill="white"
          stroke="white"
          strokeWidth="1"
        />
        {/* Northeast */}
        <path
          d="M330 130 L355 120 L375 135 L370 160 L345 175 L325 160 Z"
          fill="white"
          stroke="white"
          strokeWidth="1"
        />
        {/* Grid pattern overlay */}
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
        </pattern>
        <rect width="500" height="600" fill="url(#grid)" />
      </svg>

      {/* Brand */}
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-2xl">
            🏪
          </div>
          <span className="text-white font-bold text-2xl tracking-tight">BharatBazaar</span>
        </div>
        <h2 className="text-white text-3xl font-bold leading-snug">
          India's Premier<br />B2B Wholesale<br />Marketplace
        </h2>
        <p className="text-white/80 mt-4 text-base leading-relaxed">
          Connect directly with verified suppliers and retailers across every state in India.
        </p>
      </div>

      {/* Stats */}
      <div className="relative z-10 grid grid-cols-3 gap-4">
        {[
          { value: '50,000+', label: 'Sellers' },
          { value: '2L+', label: 'Products' },
          { value: '28 States', label: 'Covered' },
        ].map(({ value, label }) => (
          <div key={label} className="bg-white/15 rounded-2xl p-4 text-white">
            <div className="text-xl font-bold">{value}</div>
            <div className="text-white/70 text-sm mt-0.5">{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
