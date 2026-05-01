// src/pages/Login.jsx

import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { loginSuccess } from "../redux/authSlice";
import { adminLogin, studentLogin } from "../supabase/helpers";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [role, setRole] = useState("student");
  const [cnic, setCnic] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const cardRef = useRef(null);
  const logoRef = useRef(null);
  const titleRef = useRef(null);
  const toggleRef = useRef(null);
  const formRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();

    tl.fromTo(
      cardRef.current,
      { y: 80, opacity: 0, scale: 0.93 },
      { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" },
    )
      .fromTo(
        logoRef.current,
        { y: -20, opacity: 0, scale: 0.7 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.7)" },
        "-=0.4",
      )
      .fromTo(
        titleRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" },
        "-=0.2",
      )
      .fromTo(
        toggleRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" },
        "-=0.1",
      )
      .fromTo(
        formRef.current.children,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.1, ease: "power2.out" },
        "-=0.1",
      )
      .fromTo(
        btnRef.current,
        { y: 20, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.5)" },
        "-=0.1",
      );
  }, []);

  const handleRoleChange = (newRole) => {
    gsap.fromTo(
      formRef.current.children,
      { x: newRole === "admin" ? 30 : -30, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: "power2.out" },
    );
    setRole(newRole);
    setError("");
  };

  const handleLogin = async () => {
    setError("");
    setLoading(true);

    gsap.to(btnRef.current, {
      scale: 0.96,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
    });

    if (role === "admin") {
      const admin = await adminLogin(username, password);
      if (admin) {
        dispatch(loginSuccess({ user: admin, role: "admin" }));
        navigate("/admin");
      } else {
        setError("Incorrect username or password!");
        gsap.to(cardRef.current, {
          x: [-10, 10, -8, 8, -4, 4, 0],
          duration: 0.5,
          ease: "power2.out",
        });
      }
    } else {
      const student = await studentLogin(cnic, password);
      if (student) {
        dispatch(loginSuccess({ user: student, role: "student" }));
        navigate("/dashboard");
      } else {
        setError("Incorrect CNIC or password!");
        gsap.to(cardRef.current, {
          x: [-10, 10, -8, 8, -4, 4, 0],
          duration: 0.5,
          ease: "power2.out",
        });
      }
    }

    setLoading(false);
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100
                    flex items-center justify-center p-4"
    >
      <div
        ref={cardRef}
        className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md"
      >
        <div ref={logoRef} className="flex justify-center mb-4">
          <img src="/logo.svg" alt="SMIT Connect" className="w-16 h-16" />
        </div>

        <div ref={titleRef} className="text-center mb-6">
          <h1 className="text-2xl font-bold text-blue-700">SMIT Connect</h1>
          <p className="text-gray-400 text-sm mt-1">Portal Login</p>
        </div>

        <div ref={toggleRef} className="flex bg-gray-100 rounded-xl p-1 mb-6">
          <button
            onClick={() => handleRoleChange("student")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all
              ${
                role === "student"
                  ? "bg-white text-blue-700 shadow"
                  : "text-gray-500"
              }`}
          >
            🎓 Student
          </button>
          <button
            onClick={() => handleRoleChange("admin")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all
              ${
                role === "admin"
                  ? "bg-white text-blue-700 shadow"
                  : "text-gray-500"
              }`}
          >
            🔐 Admin
          </button>
        </div>

        <div ref={formRef} className="space-y-4">
          {role === "student" && (
            <div>
              <label className="block text-sm text-gray-600 mb-1">CNIC</label>
              <input
                type="text"
                placeholder="e.g. 4210112345671"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                autoComplete="nope"
                className="w-full border border-gray-300 rounded-xl px-4 py-2
                           text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          )}

          {role === "admin" && (
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Username
              </label>
              <input
                type="text"
                placeholder="Admin username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="nope"
                className="w-full border border-gray-300 rounded-xl px-4 py-2
                           text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-600 mb-1">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full border border-gray-300 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>

        {error && (
          <div
            className="bg-red-50 border border-red-200 rounded-xl
                          px-4 py-2 mt-4"
          >
            <p className="text-red-500 text-sm text-center">{error}</p>
          </div>
        )}

        <button
          ref={btnRef}
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-blue-700 text-white py-3 rounded-xl
                     font-medium hover:bg-blue-800 transition-all mt-6
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "⏳Logging in..." : "Login"}
        </button>

        {role === "student" && (
          <p className="text-center text-sm text-gray-500 mt-4">
            First time here?{" "}
            <a
              href="/signup"
              className="text-blue-600 font-medium hover:underline"
            >
              Sign up
            </a>
          </p>
        )}
      </div>
    </div>
  );
}

export default Login;
