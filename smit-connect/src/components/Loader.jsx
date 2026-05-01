// src/components/Loader.jsx

function Loader() {
  return (
    <div className="min-h-screen bg-blue-700 flex flex-col
                    items-center justify-center gap-6">

      {/* ✅ Animated logo */}
      <img
        src="/logo.svg"
        alt="SMIT Connect"
        className="w-28 h-28 animate-bounce"
      />

      <div className="flex flex-col items-center gap-2">
        <h1 className="text-white text-2xl font-bold tracking-widest">
          SMIT Connect
        </h1>
        <p className="text-blue-200 text-xs tracking-widest uppercase">
          Connecting you to the world of learning
        </p>
      </div>

      {/* ✅ Bouncing dots */}
      <div className="flex gap-2">
        {[0, 150, 300].map((delay) => (
          <div
            key={delay}
            className="w-3 h-3 bg-white rounded-full animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>

    </div>
  )
}

export default Loader