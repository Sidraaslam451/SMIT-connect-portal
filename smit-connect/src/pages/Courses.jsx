// src/pages/Courses.jsx

import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getCourses, applyForCourse, getStudentApplications } from '../supabase/helpers'

gsap.registerPlugin(ScrollTrigger)

function Courses() {
  const navigate = useNavigate()
  const { isLoggedIn, role, user } = useSelector((state) => state.auth)

  const [courses, setCourses] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [message, setMessage] = useState({ text: '', type: '' })

  // ✅ GSAP refs
  const navRef = useRef(null)
  const headerRef = useRef(null)
  const statsRef = useRef(null)
  const gridRef = useRef(null)
  const popupRef = useRef(null)

  // ✅ Entry animations
  useEffect(() => {
    const tl = gsap.timeline()

    tl.fromTo(navRef.current,
      { y: -60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
    )
    .fromTo(headerRef.current,
      { y: -30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
      '-=0.3'
    )

    return () => ScrollTrigger.getAll().forEach(t => t.kill())
  }, [])

  // ✅ Cards animation — jab loading khatam ho
  useEffect(() => {
    if (!loading && courses.length > 0) {
      gsap.fromTo(statsRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out', delay: 0.1 }
      )

      gsap.fromTo('.course-card',
        { y: 60, opacity: 0, scale: 0.95 },
        {
          y: 0, opacity: 1, scale: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          delay: 0.2
        }
      )
    }
  }, [loading, courses])

  // ✅ Popup animation
  useEffect(() => {
    if (selectedCourse && popupRef.current) {
      gsap.fromTo(popupRef.current,
        { scale: 0.85, opacity: 0, y: 30 },
        { scale: 1, opacity: 1, y: 0, duration: 0.4, ease: 'back.out(1.5)' }
      )
    }
  }, [selectedCourse])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const coursesData = await getCourses()
    setCourses(coursesData)

    if (isLoggedIn && role === 'student') {
      const appsData = await getStudentApplications(user.id)
      setApplications(appsData)
    }
    setLoading(false)
  }

  const showMessage = (text, type) => {
    setMessage({ text, type })
    setTimeout(() => setMessage({ text: '', type: '' }), 3000)
  }

  const hasApplied = (courseId) => {
    return applications.some(app => app.course_id === courseId)
  }

  const handleApply = async (course) => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    if (role === 'admin') {
      showMessage('Admins cannot apply for courses.', 'error')
      return
    }

    setApplying(course.id)
    const result = await applyForCourse(user.id, course.id)
    showMessage(result.message, result.success ? 'success' : 'error')

    if (result.success) {
      fetchData()
      // ✅ Popup close animation
      gsap.to(popupRef.current, {
        scale: 0.85, opacity: 0, y: 20,
        duration: 0.3, ease: 'power2.in',
        onComplete: () => setSelectedCourse(null)
      })
    }
    setApplying(null)
  }

  // ✅ Popup close animation
  const handleClosePopup = () => {
    gsap.to(popupRef.current, {
      scale: 0.85, opacity: 0, y: 20,
      duration: 0.25, ease: 'power2.in',
      onComplete: () => setSelectedCourse(null)
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ✅ Navbar */}
      <nav ref={navRef}
           className="bg-white shadow-sm px-6 py-4
                      flex justify-between items-center">
        <button onClick={() => navigate('/')}>
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="SMIT" className="w-9 h-9" />
            <span className="font-bold text-blue-700 text-lg">
              SMIT Connect
            </span>
          </div>
        </button>

        <div className="flex items-center gap-3">
          {isLoggedIn && role === 'student' && (
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 hover:text-blue-700 text-sm
                         font-medium transition-all"
            >
              Dashboard
            </button>
          )}
          {isLoggedIn && role === 'admin' && (
            <button
              onClick={() => navigate('/admin')}
              className="text-gray-600 hover:text-blue-700 text-sm
                         font-medium transition-all"
            >
              Admin Panel
            </button>
          )}
          {!isLoggedIn && (
            <button
              onClick={() => navigate('/login')}
              className="bg-blue-700 text-white px-4 py-2 rounded-xl
                         text-sm font-medium hover:bg-blue-800 transition-all"
            >
              Login
            </button>
          )}
        </div>
      </nav>

      {/* ✅ Header */}
      <div ref={headerRef}
           className="bg-blue-700 text-white px-6 py-14 text-center">
        <h1 className="text-3xl font-bold mb-3">
          Available Courses
        </h1>
        <p className="text-blue-200 max-w-xl mx-auto text-sm">
          Browse available courses and apply for the one you prefer!
        </p>
      </div>

      {/* ✅ Message */}
      {message.text && (
        <div className="max-w-5xl mx-auto px-6 mt-6">
          <div className={`px-4 py-3 rounded-xl text-sm font-medium
            ${message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
            {message.type === 'success' ? '✅' : '❌'} {message.text}
          </div>
        </div>
      )}

      {/* ✅ Content */}
      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* Stats */}
        <div ref={statsRef}
             className="flex items-center justify-between mb-8">
          <p className="text-gray-500 text-sm">
            Total{' '}
            <span className="font-semibold text-gray-700">
              {courses.length}
            </span>{' '}
            courses available
          </p>
          <div className="flex gap-2">
            <span className="text-xs bg-green-100 text-green-700
                             px-3 py-1 rounded-full font-medium">
              🟢 Open: {courses.filter(c => c.status === 'open').length}
            </span>
            <span className="text-xs bg-red-100 text-red-700
                             px-3 py-1 rounded-full font-medium">
              🔴 Closed: {courses.filter(c => c.status === 'closed').length}
            </span>
          </div>
        </div>

        {/* Courses grid */}
        {loading ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-4 animate-bounce">📚</p>
            <p>Loading courses...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">📚</p>
            <p className="font-medium text-gray-600">
              No courses available at the moment.
            </p>
          </div>
        ) : (
          <div ref={gridRef}
               className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const applied = hasApplied(course.id)
              const isOpen = course.status === 'open'

              return (
                <div
                  key={course.id}
                  className="course-card bg-white rounded-2xl shadow-sm
                             border border-gray-100 hover:shadow-lg
                             hover:-translate-y-1 transition-all duration-300
                             overflow-hidden"
                >
                  {/* Color bar */}
                  <div className={`h-2 ${isOpen ? 'bg-green-500' : 'bg-red-400'}`} />

                  <div className="p-6">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl
                                      flex items-center justify-center">
                        <span className="text-2xl">📚</span>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full font-medium
                        ${isOpen
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                        }`}>
                        {isOpen ? '🟢 Open' : '🔴 Closed'}
                      </span>
                    </div>

                    {/* Name */}
                    <h3 className="font-bold text-gray-700 text-lg mb-2">
                      {course.name}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-400 text-sm mb-6 line-clamp-3 min-h-12">
                      {course.description || 'No description provided.'}
                    </p>

                    {/* Button */}
                    {applied ? (
                      <div className="w-full bg-green-50 text-green-700 py-3
                                      rounded-xl text-sm font-medium text-center
                                      border border-green-200">
                        ✅ Already Applied
                      </div>
                    ) : isOpen ? (
                      <button
                        onClick={() => {
                          if (!isLoggedIn) navigate('/login')
                          else setSelectedCourse(course)
                        }}
                        className="w-full bg-blue-700 text-white py-3 rounded-xl
                                   text-sm font-medium hover:bg-blue-800
                                   transition-all hover:scale-105"
                      >
                        {isLoggedIn ? 'Apply' : 'Login to Apply'}
                      </button>
                    ) : (
                      <button
                        disabled
                        className="w-full bg-gray-100 text-gray-400 py-3
                                   rounded-xl text-sm font-medium cursor-not-allowed"
                      >
                        Admissions Closed
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ✅ Footer */}
      <footer className="bg-blue-700 text-white text-center py-6 mt-10">
        <p className="text-blue-100 text-sm">
          © 2024 SMIT Connect Portal — Saylani Mass IT Training
        </p>
      </footer>

      {/* ✅ Apply Popup */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center
                        justify-center z-50 p-4">
          <div ref={popupRef}
               className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">

            <h3 className="text-lg font-bold text-gray-700 mb-2">
              📚 Course Apply Confirm
            </h3>

            <div className="bg-blue-50 rounded-xl p-4 mb-4">
              <p className="font-semibold text-blue-700">
                {selectedCourse.name}
              </p>
              <p className="text-blue-500 text-sm mt-1">
                {selectedCourse.description}
              </p>
            </div>

            <p className="text-gray-500 text-sm mb-6">
              Are you sure you want to apply for this course? Please confirm your application.
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleClosePopup}
                className="flex-1 border border-gray-200 text-gray-600
                           py-2 rounded-xl text-sm font-medium
                           hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleApply(selectedCourse)}
                disabled={applying === selectedCourse.id}
                className="flex-1 bg-blue-700 text-white py-2 rounded-xl
                           text-sm font-medium hover:bg-blue-800 transition-all
                           disabled:opacity-50"
              >
                {applying === selectedCourse.id
                  ? '⏳ Applying...'
                  : '✅ Confirm Apply'
                }
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Courses