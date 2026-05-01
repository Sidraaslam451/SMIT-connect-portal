// src/pages/StudentDashboard.jsx

import { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { logout, loginSuccess } from '../redux/authSlice'
import { uploadAvatar, updateStudentAvatar } from '../supabase/helpers'
import StudentCourses from '../components/student/StudentCourses'
import StudentLeaves from '../components/student/StudentLeaves'

function StudentDashboard() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const [activeTab, setActiveTab] = useState('courses')
  const [uploading, setUploading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar_url || null)

  // ✅ GSAP refs
  const navRef = useRef(null)
  const bannerRef = useRef(null)
  const tabsRef = useRef(null)
  const contentRef = useRef(null)
  const avatarRef = useRef(null)

  useEffect(() => {
    const tl = gsap.timeline()

    // Navbar
    tl.fromTo(navRef.current,
      { y: -60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
    )
    // Banner
    .fromTo(bannerRef.current,
      { y: -30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
      '-=0.3'
    )
    // Avatar bounce
    .fromTo(avatarRef.current,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' },
      '-=0.3'
    )
    // Tabs
    .fromTo(tabsRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
    // Content
    .fromTo(contentRef.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
      '-=0.2'
    )
  }, [])

  // ✅ Tab change animation
  const handleTabChange = (tab) => {
    gsap.fromTo(contentRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }
    )
    setActiveTab(tab)
  }

  const handleLogout = () => {
    // ✅ Logout animation
    gsap.to(navRef.current,
      { y: -60, opacity: 0, duration: 0.4, ease: 'power2.in' }
    )
    gsap.to(bannerRef.current,
      {
        y: -30, opacity: 0, duration: 0.3,
        ease: 'power2.in', delay: 0.1,
        onComplete: () => {
          dispatch(logout())
          navigate('/login')
        }
      }
    )
  }

  // ✅ Picture upload handle
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // File size check — 2MB max
    if (file.size > 2 * 1024 * 1024) {
      alert('The image must be smaller than 2MB!')
      return
    }

    setUploading(true)

    // ✅ Preview dikhao pehle
    const localUrl = URL.createObjectURL(file)
    setAvatarPreview(localUrl)

    // ✅ Supabase par upload karo
    const publicUrl = await uploadAvatar(user.id, file)

    if (publicUrl) {
      // ✅ Database mein save karo
      const updatedStudent = await updateStudentAvatar(user.id, publicUrl)

      if (updatedStudent) {
        // ✅ Redux mein bhi update karo
        dispatch(loginSuccess({
          user: { ...user, avatar_url: publicUrl },
          role: 'student'
        }))
        setAvatarPreview(publicUrl)

        // ✅ Avatar bounce animation
        gsap.fromTo(avatarRef.current,
          { scale: 1.2 },
          { scale: 1, duration: 0.4, ease: 'back.out(1.5)' }
        )
      }
    } else {
      alert('There was an issue with the upload! Please try again.')
      setAvatarPreview(user?.avatar_url || null)
    }

    setUploading(false)
    e.target.value = ''
  }

  const tabs = [
    { id: 'courses', label: 'Courses', icon: '📚' },
    { id: 'leaves', label: 'My Leaves', icon: '📝' },
  ]

  return (
    <div className="min-h-screen bg-gray-100">

      {/* ✅ Navbar */}
      <nav ref={navRef}
           className="bg-white shadow-sm px-6 py-4
                      flex justify-between items-center">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="SMIT" className="w-9 h-9" />
          <span className="font-bold text-blue-700">SMIT Connect</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-gray-700">
              {user?.name}
            </p>
            <p className="text-xs text-gray-400">{user?.roll_number}</p>
          </div>

          {/* ✅ Avatar with upload */}
          <label className="cursor-pointer relative group" title="Photo change karein">
            <div ref={avatarRef}
                 className="w-10 h-10 rounded-full overflow-hidden
                            border-2 border-blue-200 hover:border-blue-500
                            transition-all">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-blue-100 flex
                                items-center justify-center">
                  <span className="text-blue-700 font-bold text-sm">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}

              {/* ✅ Hover overlay */}
              <div className="absolute inset-0 bg-black/40 rounded-full
                              opacity-0 group-hover:opacity-100 transition-all
                              flex items-center justify-center">
                <span className="text-white text-xs">
                  {uploading ? '⏳' : '📷'}
                </span>
              </div>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <button
            onClick={handleLogout}
            className="bg-red-50 text-red-600 px-4 py-2 rounded-xl
                       text-sm font-medium hover:bg-red-100 transition-all"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* ✅ Welcome banner */}
      <div ref={bannerRef}
           className="bg-blue-700 text-white px-6 py-8">
        <div className="max-w-5xl mx-auto flex items-center gap-5">

          {/* ✅ Big avatar in banner */}
          <label className="cursor-pointer relative group flex-shrink-0"
                 title="Photo change karein">
            <div className="w-16 h-16 rounded-full overflow-hidden
                            border-3 border-white/30 hover:border-white/70
                            transition-all shadow-lg">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-blue-500 flex
                                items-center justify-center">
                  <span className="text-white font-bold text-2xl">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 rounded-full
                              opacity-0 group-hover:opacity-100 transition-all
                              flex items-center justify-center">
                <span className="text-white text-sm">
                  {uploading ? '⏳' : '📷'}
                </span>
              </div>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <div>
            <h1 className="text-2xl font-bold mb-1">
              Assalamu Alaikum, {user?.name}! 👋
            </h1>
            <p className="text-blue-200 text-sm">
              Roll Number: {user?.roll_number} | CNIC: {user?.cnic}
            </p>
            <p className="text-blue-300 text-xs mt-1">
              📷 Click on the photo to upload your picture.
            </p>
          </div>
        </div>
      </div>

      {/* ✅ Tabs */}
      <div ref={tabsRef}
           className="bg-white border-b border-gray-100 px-6">
        <div className="max-w-5xl mx-auto flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm
                          font-medium transition-all border-b-2
                ${activeTab === tab.id
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ✅ Content */}
      <div ref={contentRef}
           className="max-w-5xl mx-auto px-6 py-8">
        {activeTab === 'courses' && <StudentCourses />}
        {activeTab === 'leaves' && <StudentLeaves />}
      </div>

    </div>
  )
}

export default StudentDashboard