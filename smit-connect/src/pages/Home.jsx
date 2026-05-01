// src/pages/Home.jsx

import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import NavLogo from "../components/NavLogo";

// ✅ ScrollTrigger register karo
gsap.registerPlugin(ScrollTrigger);

function Home() {
  const navigate = useNavigate();
  const { isLoggedIn, role } = useSelector((state) => state.auth);

  // ✅ Refs — jin elements ko animate karna hai
  const navRef = useRef(null);
  const heroTitleRef = useRef(null);
  const heroSubRef = useRef(null);
  const heroButtonsRef = useRef(null);
  const featuresRef = useRef(null);
  const postsRef = useRef(null);

  useEffect(() => {
    // ✅ Master timeline
    const tl = gsap.timeline();

    // Navbar slide down
    tl.fromTo(
      navRef.current,
      { y: -80, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
    )

      // Hero title
      .fromTo(
        heroTitleRef.current,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
        "-=0.2",
      )

      // Hero subtitle
      .fromTo(
        heroSubRef.current,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
        "-=0.4",
      )

      // Hero buttons
      .fromTo(
        heroButtonsRef.current.children,
        { y: 30, opacity: 0, scale: 0.9 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.15,
          ease: "back.out(1.5)",
        },
        "-=0.3",
      );

    // ✅ Feature cards scroll animation
    gsap.fromTo(
      ".feature-card",
      { y: 80, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: featuresRef.current,
          start: "top 80%",
        },
      },
    );

    // ✅ Posts scroll animation
    gsap.fromTo(
      ".post-card",
      { y: 60, opacity: 0, scale: 0.95 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.6,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: postsRef.current,
          start: "top 80%",
        },
      },
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  const handleStudentClick = () => {
    if (isLoggedIn && role === "student") navigate("/dashboard");
    else navigate("/login");
  };

  const handleAdminClick = () => {
    if (isLoggedIn && role === "admin") navigate("/admin");
    else navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ✅ Navbar */}
      <nav
        ref={navRef}
        className="bg-white shadow-sm px-6 py-4 flex justify-between items-center"
      >
        <NavLogo />
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/courses")}
            className="text-gray-600 hover:text-blue-700 text-sm font-medium transition-all"
          >
            Courses
          </button>
          <button
            onClick={handleStudentClick}
            className="bg-blue-700 text-white px-4 py-2 rounded-xl
                       text-sm font-medium hover:bg-blue-800 transition-all"
          >
            {isLoggedIn && role === "student" ? "Dashboard" : "Student Login"}
          </button>
        </div>
      </nav>

      {/* ✅ Hero Section */}
      <div className="bg-blue-700 text-white py-20 px-6 text-center overflow-hidden">
        <h1 ref={heroTitleRef} className="text-4xl md:text-5xl font-bold mb-4">
          SMIT Connect Portal
        </h1>
        <p
          ref={heroSubRef}
          className="text-blue-100 text-lg mb-10 max-w-xl mx-auto"
        >
          Saylani Mass IT Training’s official student portal — explore courses,
          apply, and manage your leave!
        </p>
        <div
          ref={heroButtonsRef}
          className="flex gap-4 justify-center flex-wrap"
        >
          <button
            onClick={handleStudentClick}
            className="bg-white text-blue-700 px-6 py-3 rounded-xl
                       font-semibold hover:bg-blue-50 transition-all shadow-md
                       hover:scale-105"
          >
            🎓 Student Login / Signup
          </button>
          <button
            onClick={() => navigate("/courses")}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl
                       font-semibold hover:bg-blue-500 transition-all
                       border border-blue-400 hover:scale-105"
          >
            📚 View new courses
          </button>
          <button
            onClick={handleAdminClick}
            className="bg-blue-800 text-white px-6 py-3 rounded-xl
                       font-semibold hover:bg-blue-900 transition-all
                       hover:scale-105"
          >
            🔐 Admin Login
          </button>
        </div>
      </div>

      {/* ✅ Features Section */}
      <div ref={featuresRef} className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-center text-gray-700 mb-12">
          What does the portal offer?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: "📚",
              title: "Courses",
              desc: "Browse available courses and apply for the one you prefer.",
              color: "bg-blue-100",
            },
            {
              icon: "📝",
              title: "Leave Management",
              desc: "Submit leave requests and track the status of your leave.",
              color: "bg-green-100",
            },
            {
              icon: "👨‍💼",
              title: "Admin Panel",
              desc: "Admins can efficiently manage students, courses, and leaves.",
              color: "bg-purple-100",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="feature-card bg-white rounded-2xl p-6 shadow-sm
                         border border-gray-100 hover:shadow-lg
                         hover:-translate-y-1 transition-all duration-300
                         cursor-default"
            >
              <div
                className={`w-12 h-12 ${item.color} rounded-xl
                              flex items-center justify-center mb-4`}
              >
                <span className="text-2xl">{item.icon}</span>
              </div>
              <h3 className="font-bold text-gray-700 mb-2">{item.title}</h3>
              <p className="text-gray-500 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ✅ Facebook Posts Section */}
      <div className="bg-white py-16 px-6">
        <div ref={postsRef} className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-700 mb-4">
            SMIT Latest Updates
          </h2>
          <p className="text-center text-gray-400 text-sm mb-10">
            Latest posts from the SMIT Facebook page.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {[
              {
                text: "🎓 New batch starting soon! Admissions are open for Web Development, Mobile Apps, and AI courses.",
                likes: "245",
                comments: "38",
              },
              {
                text: "📢 The SMIT Connect Portal has been launched! Students can now apply for courses from home.",
                likes: "189",
                comments: "24",
              },
              {
                text: "🏆 Our students have won 1st position in a national level hackathon! Congratulations to the SMIT family! 💪",
                likes: "512",
                comments: "97",
              },
              {
                text: "📅 Reminder: The schedule for this week's classes has been changed. The updated schedule is available on the portal.",
                likes: "134",
                comments: "15",
              },
            ].map((post, i) => (
              <div
                key={i}
                className="post-card bg-white border border-gray-100 rounded-2xl
                           p-6 shadow-sm hover:shadow-md transition-all
                           hover:-translate-y-1 duration-300"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 bg-blue-700 rounded-full
                                  flex items-center justify-center"
                  >
                    <span className="text-white font-bold text-sm">S</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-700 text-sm">
                      Saylani Welfare
                    </p>
                    <p className="text-gray-400 text-xs">Facebook Page</p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {post.text}
                </p>
                <div className="mt-4 pt-4 border-t border-gray-50 flex gap-4">
                  <span className="text-gray-400 text-xs">
                    👍 {post.likes} Likes
                  </span>
                  <span className="text-gray-400 text-xs">
                    💬 {post.comments} Comments
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <a
              href="https://www.facebook.com/Saylaniwelfare"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-blue-700 text-white
                         px-6 py-3 rounded-xl font-medium hover:bg-blue-800
                         transition-all hover:scale-105"
            >
              📘 View more posts on our Facebook Page
            </a>
          </div>
        </div>
      </div>

      {/* ✅ Footer */}
      <footer className="bg-blue-700 text-white text-center py-6">
        <p className="text-blue-100 text-sm">
          © 2024 SMIT Connect Portal — Saylani Mass IT Training
        </p>
      </footer>
    </div>
  );
}

export default Home;
