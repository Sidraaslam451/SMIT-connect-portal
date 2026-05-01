// src/components/NavLogo.jsx

function NavLogo({ dark = false }) {
  return (
    <div className="flex items-center gap-3">

      {/* ✅ Animated logo icon */}
      <div className="relative w-10 h-10 flex-shrink-0">
        <img
          src="/logo.svg"
          alt="SMIT Connect"
          className="w-10 h-10"
        />
      </div>

      {/* ✅ Text */}
      <div className="flex flex-col leading-tight">
        <span className={`font-bold text-base tracking-wide
          ${dark ? 'text-white' : 'text-blue-700'}`}>
          SMIT Connect
        </span>
        <span className={`text-xs tracking-widest uppercase
          ${dark ? 'text-blue-300' : 'text-gray-400'}`}>
          Portal
        </span>
      </div>

    </div>
  )
}

export default NavLogo