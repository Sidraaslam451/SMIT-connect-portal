// src/pages/Signup.jsx

import { useState, useEffect, useRef } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { loginSuccess } from '../redux/authSlice'
import { checkStudentExists, registerStudent } from '../supabase/helpers'

function Signup() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [cnic, setCnic] = useState('')
  const [rollNumber, setRollNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const cardRef = useRef(null)
  const logoRef = useRef(null)
  const titleRef = useRef(null)
  const formRef = useRef(null)
  const btnRef = useRef(null)
  const linkRef = useRef(null)

  useEffect(() => {
    const tl = gsap.timeline()

    tl.fromTo(cardRef.current,
      { y: 80, opacity: 0, scale: 0.93 },
      { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' }
    )
    .fromTo(logoRef.current,
      { y: -20, opacity: 0, scale: 0.7 },
      { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' },
      '-=0.4'
    )
    .fromTo(titleRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
    .fromTo(formRef.current.children,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, stagger: 0.1, ease: 'power2.out' },
      '-=0.1'
    )
    .fromTo(btnRef.current,
      { y: 20, opacity: 0, scale: 0.95 },
      { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.5)' },
      '-=0.1'
    )
    .fromTo(linkRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.3 },
      '-=0.1'
    )
  }, [])

  const showError = (msg) => {
    setError(msg)
    gsap.to(cardRef.current, {
      x: [-10, 10, -8, 8, -4, 4, 0],
      duration: 0.5,
      ease: 'power2.out'
    })
  }

  const handleSignup = async () => {
    setError('')

    if (!cnic || !rollNumber || !password || !confirmPassword) {
      showError('All fields are required!')
      return
    }
    if (password !== confirmPassword) {
      showError('Both passwords do not match!')
      return
    }
    if (password.length < 6) {
      showError('Password should be atleast 6 characters !')
      return
    }

    setLoading(true)

    gsap.to(btnRef.current, {
      scale: 0.96, duration: 0.1, yoyo: true, repeat: 1
    })

    const student = await checkStudentExists(cnic, rollNumber)

    if (!student) {
      showError('Your CNIC or Roll Number is not found in the system! Please contact the admin.')
      setLoading(false)
      return
    }

    if (student.is_registered) {
      showError('You are already registered! Please log in.')
      setLoading(false)
      return
    }

    const registered = await registerStudent(cnic, rollNumber, password)

    if (registered) {
      gsap.to(cardRef.current, {
        scale: 1.03, opacity: 0, y: -30,
        duration: 0.4, ease: 'power2.in',
        onComplete: () => {
          dispatch(loginSuccess({ user: registered, role: 'student' }))
          navigate('/dashboard')
        }
      })
    } else {
      showError('Something went wrong! Please try again')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100
                    flex items-center justify-center p-4">
      <div ref={cardRef}
           className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">

        <div ref={logoRef} className="flex justify-center mb-4">
          <img src="/logo.svg" alt="SMIT Connect" className="w-16 h-16" />
        </div>

        <div ref={titleRef} className="text-center mb-6">
          <h1 className="text-2xl font-bold text-blue-700">
            SMIT Connect
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Student Signup
          </p>
        </div>

        <div ref={formRef} className="space-y-4">

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              CNIC <span className="text-red-400">*</span>
            </label>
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

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Roll Number <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. SMIT-2024-001"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              autoComplete="nope"
              className="w-full border border-gray-300 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Password <span className="text-red-400">*</span>
            </label>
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

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Confirm Password <span className="text-red-400">*</span>
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full border border-gray-300 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl
                          px-4 py-2 mt-4">
            <p className="text-red-500 text-sm text-center">{error}</p>
          </div>
        )}

        <button
          ref={btnRef}
          onClick={handleSignup}
          disabled={loading}
          className="w-full bg-blue-700 text-white py-3 rounded-xl
                     font-medium hover:bg-blue-800 transition-all mt-6
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '⏳ Registering...”' : 'Signup'}
        </button>

        <p ref={linkRef}
           className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{' '}
          <a href="/login"
             className="text-blue-600 font-medium hover:underline">
            Login
          </a>
        </p>

      </div>
    </div>
  )
}

export default Signup