// src/components/student/StudentCourses.jsx

import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { getCourses, applyForCourse, getStudentApplications } from '../../supabase/helpers'

function StudentCourses() {
  const { user } = useSelector((state) => state.auth)
  const [courses, setCourses] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(null)
  const [message, setMessage] = useState({ text: '', type: '' })
  const [selectedCourse, setSelectedCourse] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const [coursesData, appsData] = await Promise.all([
      getCourses(),
      getStudentApplications(user.id)
    ])
    setCourses(coursesData)
    setApplications(appsData)
    setLoading(false)
  }

  const showMessage = (text, type) => {
    setMessage({ text, type })
    setTimeout(() => setMessage({ text: '', type: '' }), 3000)
  }

  // ✅ Check karo student ne apply kiya hai ya nahi
  const hasApplied = (courseId) => {
    return applications.some(app => app.course_id === courseId)
  }

  // ✅ Apply karo
  const handleApply = async (course) => {
    setApplying(course.id)
    const result = await applyForCourse(user.id, course.id)
    showMessage(result.message, result.success ? 'success' : 'error')
    if (result.success) {
      fetchData()
      setSelectedCourse(null)
    }
    setApplying(null)
  }

  if (loading) {
    return (
      <div className="text-center py-12 text-gray-400">
        ⏳Courses are loading...
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* ✅ Message */}
      {message.text && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium
          ${message.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
          {message.type === 'success' ? '✅' : '❌'} {message.text}
        </div>
      )}

      <h2 className="text-xl font-bold text-gray-700">
        📚 Available Courses
      </h2>

      {/* ✅ Courses grid */}
      {courses.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <p className="text-4xl mb-3">📚</p>
          <p className="font-medium text-gray-600">No courses available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((course) => {
            const applied = hasApplied(course.id)
            const isOpen = course.status === 'open'

            return (
              <div key={course.id}
                   className="bg-white rounded-2xl p-6 shadow-sm 
                              border border-gray-100 hover:shadow-md transition-all">

                {/* Course header */}
                <div className="flex justify-between items-start mb-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl 
                                  flex items-center justify-center">
                    <span className="text-xl">📚</span>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-medium
                    ${isOpen
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                    }`}>
                    {isOpen ? '🟢 Open' : '🔴 Closed'}
                  </span>
                </div>

                <h3 className="font-bold text-gray-700 mb-2">
                  {course.name}
                </h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                  {course.description || 'No description provided.'}
                </p>

                {/* Apply button */}
                {applied ? (
                  <div className="w-full bg-green-50 text-green-700 py-2 
                                  rounded-xl text-sm font-medium text-center">
                    ✅ Already Applied
                  </div>
                ) : isOpen ? (
                  <button
                    onClick={() => setSelectedCourse(course)}
                    className="w-full bg-blue-700 text-white py-2 rounded-xl
                               text-sm font-medium hover:bg-blue-800 transition-all"
                  >
                    Apply
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full bg-gray-100 text-gray-400 py-2 rounded-xl
                               text-sm font-medium cursor-not-allowed"
                  >
                    Admissions Closed
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ✅ Apply Confirmation Popup */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center 
                        justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">

            <h3 className="text-lg font-bold text-gray-700 mb-2">
              📚 Course Apply
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              Are you sure you want to apply for the course <span className="font-semibold text-blue-700">
                "{selectedCourse.name}"
              </span>?
            </p>

            <div className="bg-blue-50 rounded-xl px-4 py-3 mb-6">
              <p className="text-blue-700 text-sm">
                ℹ️ After applying, you will be contacted by the admin.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedCourse(null)}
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
                  ? 'Applying...'
                  : 'Confirm Apply'
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentCourses