// src/components/admin/CourseManagement.jsx

import { useState, useEffect } from 'react'
import { getAllCourses, addCourse, updateCourse, deleteCourse } from '../../supabase/helpers'

// ✅ Empty form template
const emptyForm = {
  name: '',
  description: '',
  status: 'open',
}

function CourseManagement() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPopup, setShowPopup] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    setLoading(true)
    const data = await getAllCourses()
    setCourses(data)
    setLoading(false)
  }

  const showMessage = (text, type) => {
    setMessage({ text, type })
    setTimeout(() => setMessage({ text: '', type: '' }), 3000)
  }

  // ✅ Add button click
  const handleAddClick = () => {
    setEditingCourse(null)
    setForm(emptyForm)
    setShowPopup(true)
  }

  // ✅ Edit button click
  const handleEditClick = (course) => {
    setEditingCourse(course)
    setForm({
      name: course.name,
      description: course.description,
      status: course.status,
    })
    setShowPopup(true)
  }

  // ✅ Form submit
  const handleSubmit = async () => {
    if (!form.name.trim()) {
      showMessage('Course name required', 'error')
      return
    }

    setSaving(true)

    if (editingCourse) {
      // Edit mode
      const updated = await updateCourse(editingCourse.id, {
        name: form.name,
        description: form.description,
        status: form.status,
      })

      if (updated) {
        showMessage('Course updated successfully.', 'success')
        fetchCourses()
        setShowPopup(false)
      } else {
        showMessage('Failed to update the course.', 'error')
      }
    } else {
      // Add mode
      const added = await addCourse({
        name: form.name,
        description: form.description,
        status: form.status,
      })

      if (added) {
        showMessage('Course added successfully.', 'success')
        fetchCourses()
        setShowPopup(false)
      } else {
        showMessage('Failed to add the course.', 'error')
      }
    }

    setSaving(false)
  }

  // ✅ Delete course
  const handleDelete = async (id, name) => {
    if (!window.confirm(`"${name}" Want to delete this course?`)) return

    const success = await deleteCourse(id)
    if (success) {
      showMessage(`"${name}" deleted successfully.`, 'success')
      fetchCourses()
    } else {
      showMessage('Failed to delete the course.', 'error')
    }
  }

  // ✅ Quick status toggle
  const handleStatusToggle = async (course) => {
    const newStatus = course.status === 'open' ? 'closed' : 'open'
    const updated = await updateCourse(course.id, { status: newStatus })
    if (updated) {
      showMessage(`Status "${newStatus}" succes `, 'success')
      fetchCourses()
    }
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

      {/* ✅ Top bar */}
      <div className="bg-white rounded-2xl p-6 shadow-sm 
                      flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-700">
            📚 Course Management
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Total: {courses.length} courses
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="bg-blue-700 text-white px-5 py-2 rounded-xl 
                     text-sm font-medium hover:bg-blue-800 transition-all
                     flex items-center gap-2"
        >
          ➕ Add Course
        </button>
      </div>

      {/* ✅ Courses Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center text-gray-400 shadow-sm">
          ⏳ Courses are loading...
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <p className="text-4xl mb-3">📚</p>
          <p className="font-medium text-gray-600">No courses available</p>
          <p className="text-sm text-gray-400 mt-1">
            💡 Add a new course to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course) => (
            <div key={course.id}
                 className="bg-white rounded-2xl p-6 shadow-sm 
                            hover:shadow-md transition-all border border-gray-100">

              {/* Course header */}
              <div className="flex justify-between items-start mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl 
                                flex items-center justify-center">
                  <span className="text-xl">📚</span>
                </div>
                {/* Status badge */}
                <button
                  onClick={() => handleStatusToggle(course)}
                  className={`text-xs px-3 py-1 rounded-full font-medium
                              cursor-pointer transition-all
                    ${course.status === 'open'
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-red-100 text-red-700 hover:bg-red-200'
                    }`}>
                  {course.status === 'open' ? '🟢 Open' : '🔴 Closed'}
                </button>
              </div>

              {/* Course name */}
              <h3 className="font-bold text-gray-700 mb-2">
                {course.name}
              </h3>

              {/* Description */}
              <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                {course.description || 'No description provided.'}
              </p>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-gray-50">
                <button
                  onClick={() => handleEditClick(course)}
                  className="flex-1 bg-blue-50 text-blue-700 py-2 rounded-xl
                             text-sm font-medium hover:bg-blue-100 transition-all"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(course.id, course.name)}
                  className="flex-1 bg-red-50 text-red-600 py-2 rounded-xl
                             text-sm font-medium hover:bg-red-100 transition-all"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ✅ Popup Modal */}
      {showPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center 
                        justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">

            {/* Popup header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-700">
                {editingCourse ? '✏️ Edit Course' : '➕ Add Course'}
              </h3>
              <button
                onClick={() => setShowPopup(false)}
                className="text-gray-400 hover:text-gray-600 text-xl 
                           w-8 h-8 flex items-center justify-center
                           hover:bg-gray-100 rounded-lg transition-all"
              >
                ✕
              </button>
            </div>

            {/* Course Name */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1">
                Course Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Web Development"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-300 rounded-xl px-4 py-2
                           text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* Description */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1">
                Description
              </label>
              <textarea
                placeholder="Write a brief description about the course..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="w-full border border-gray-300 rounded-xl px-4 py-2
                           text-sm focus:outline-none focus:ring-2 focus:ring-blue-400
                           resize-none"
              />
            </div>

            {/* Status */}
            <div className="mb-6">
              <label className="block text-sm text-gray-600 mb-1">
                Status
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => setForm({ ...form, status: 'open' })}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium 
                              transition-all border
                    ${form.status === 'open'
                      ? 'bg-green-600 text-white border-green-600'
                      : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                >
                  🟢 Open
                </button>
                <button
                  onClick={() => setForm({ ...form, status: 'closed' })}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium 
                              transition-all border
                    ${form.status === 'closed'
                      ? 'bg-red-500 text-white border-red-500'
                      : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                >
                  🔴 Closed
                </button>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowPopup(false)}
                className="flex-1 border border-gray-200 text-gray-600 py-2 
                           rounded-xl text-sm font-medium hover:bg-gray-50 
                           transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={saving}
                className="flex-1 bg-blue-700 text-white py-2 rounded-xl 
                           text-sm font-medium hover:bg-blue-800 transition-all
                           disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving
                  ? 'Saving...'
                  : editingCourse ? 'Update Course' : 'Add Course'
                }
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default CourseManagement