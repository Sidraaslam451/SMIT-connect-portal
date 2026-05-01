// src/pages/AdminPanel.jsx

import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { logout } from "../redux/authSlice";
import StudentManagement from "../components/admin/StudentManagement";
import CourseManagement from "../components/admin/CourseManagement";
import LeaveManagement from "../components/admin/LeaveManagement";
import AdminSettings from "../components/admin/AdminSettings";
import NavLogo from "../components/NavLogo";

function AdminPanel() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("students");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // ✅ GSAP refs
  const sidebarRef = useRef(null);
  const headerRef = useRef(null);
  const contentRef = useRef(null);

  // ✅ GSAP animation
  useEffect(() => {
    const tl = gsap.timeline();

    tl.fromTo(
      sidebarRef.current,
      { x: -100, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
    )
    .fromTo(
      headerRef.current,
      { y: -50, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
      "-=0.3"
    )
    .fromTo(
      contentRef.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
      "-=0.2"
    );
  }, []);

  // ✅ Tab change animation
  const handleTabChange = (id) => {
    gsap.fromTo(
      contentRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }
    );
    setActiveTab(id);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const menuItems = [
    { id: "students", label: "Students", icon: "👨‍🎓" },
    { id: "courses", label: "Courses", icon: "📚" },
    { id: "leaves", label: "Leaves", icon: "📝" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "students": return <StudentManagement />;
      case "courses":  return <CourseManagement />;
      case "leaves":   return <LeaveManagement />;
      case "settings": return <AdminSettings />;
      default:         return <StudentManagement />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* ✅ Sidebar */}
      <div
        ref={sidebarRef}
        className={`bg-blue-900 text-white flex flex-col transition-all duration-300
          ${sidebarOpen ? "w-64" : "w-16"}`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-3 py-4 border-b border-blue-800">
          {sidebarOpen ? (
            <NavLogo dark={true} />
          ) : (
            <img src="/logo.svg" alt="SMIT" className="w-8 h-8" />
          )}
        </div>

        {/* Admin info */}
        {sidebarOpen && (
          <div className="p-4 border-b border-blue-800">
            <p className="text-blue-200 text-xs mb-1">Logged in as</p>
            <p className="text-white font-semibold text-sm truncate">
              {user?.name}
            </p>
            <span className="text-xs bg-blue-700 text-blue-100
                             px-2 py-0.5 rounded-full mt-1 inline-block">
              Admin
            </span>
          </div>
        )}

        {/* Menu items */}
        <nav className="flex-1 p-3 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl
                text-sm font-medium transition-all
                ${activeTab === item.id
                  ? "bg-white text-blue-900"
                  : "text-blue-200 hover:bg-blue-800 hover:text-white"
                }`}
            >
              <span className="text-lg flex-shrink-0">{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-blue-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl
                       text-sm font-medium text-blue-200
                       hover:bg-red-500 hover:text-white transition-all"
          >
            <span className="text-lg flex-shrink-0">🚪</span>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* ✅ Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Header */}
        <header
          ref={headerRef}
          className="bg-white shadow-sm px-6 py-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-500 hover:text-blue-700 transition-all"
            >
              {sidebarOpen ? "◀" : "▶"}
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-700">
                {menuItems.find((m) => m.id === activeTab)?.icon}{" "}
                {menuItems.find((m) => m.id === activeTab)?.label}
              </h1>
              <p className="text-gray-400 text-xs">SMIT Connect Admin Panel</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2
                          bg-green-50 px-4 py-2 rounded-xl">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-700 text-sm font-medium">
              System Active
            </span>
          </div>
        </header>

        {/* Main content */}
        <main
          ref={contentRef}
          className="flex-1 overflow-auto p-6"
        >
          {renderContent()}
        </main>

      </div>
    </div>
  );
}

export default AdminPanel;