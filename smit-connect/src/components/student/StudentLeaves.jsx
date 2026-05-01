// src/components/student/StudentLeaves.jsx

import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { submitLeave, getStudentLeaves } from '../../supabase/helpers'

const emptyForm = {
  reason: '',
  from_date: '',
  to_date: '',
  image_url: '',
}

function StudentLeaves() {
  const { user } = useSelector((state) => state.auth)
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })

  useEffect(() => {
    fetchLeaves()
  }, [])

  const fetchLeaves = async () => {
    setLoading(true)
    const data = await getStudentLeaves(user.id)
    setLeaves(data)
    setLoading(false)
  }

  const showMessage = (text, type) => {
    setMessage({ text, type })
    setTimeout(() => setMessage({ text: '', type: '' }), 3000)
  }

  const handleSubmit = async () => {
    if (!form.reason || !form.from_date || !form.to_date) {
      showMessage('Please fill in all fields.', 'error')
      return
    }

    if (form.from_date > form.to_date) {
      showMessage('From date must be before To date.', 'error')
      return
    }

    setSubmitting(true)

    const success = await submitLeave({
      student_id: user.id,
      reason: form.reason,
      from_date: form.from_date,
      to_date: form.to_date,
      image_url: form.image_url || null,
    })

    if (success) {
      showMessage('Leave request submitted successfully!', 'success')
      setForm(emptyForm)
      setShowForm(false)
      fetchLeaves()
    } else {
      showMessage('Failed to submit leave request.', 'error')
    }

    setSubmitting(false)
  }

  const getStatusStyle = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-700'
      case 'rejected': return 'bg-red-100 text-red-700'
      default:         return 'bg-yellow-100 text-yellow-700'
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'approved': return '✅ Approved'
      case 'rejected': return '❌ Rejected'
      default:         return '⏳ Pending'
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
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-700">
          📝 My Leave Requests
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-700 text-white px-4 py-2 rounded-xl
                     text-sm font-medium hover:bg-blue-800 transition-all"
        >
          ➕ Leave Request
        </button>
      </div>

      {/* ✅ Leaves list */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">
          ⏳ Loading leave requests...
        </div>
      ) : leaves.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <p className="text-4xl mb-3">📝</p>
          <p className="font-medium text-gray-600">
            No leave requests available at the moment.
          </p>
          <p className="text-sm text-gray-400 mt-1">
            💡 You can submit a new leave request at any time.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {leaves.map((leave) => (
            <div key={leave.id}
                 className="bg-white rounded-2xl p-5 shadow-sm 
                            border border-gray-100">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-700 mb-1">
                    {leave.reason}
                  </p>
                  <p className="text-xs text-gray-400">
                    📅 {leave.from_date} → {leave.to_date}
                  </p>
                  {leave.image_url && (
                    <a
                      href={leave.image_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                    >
                      📎 View attachments . 
                    </a>
                  )}
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ml-4
                                 ${getStatusStyle(leave.status)}`}>
                  {getStatusLabel(leave.status)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ✅ Leave Form Popup */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center 
                        justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">

            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-700">
                📝 New Leave Request
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600 w-8 h-8 
                           flex items-center justify-center 
                           hover:bg-gray-100 rounded-lg transition-all"
              >
                ✕
              </button>
            </div>

            {/* Reason */}
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1">
                Reason <span className="text-red-400">*</span>
              </label>
              <textarea
                placeholder="Leave ki wajah likho..."
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                rows={3}
                className="w-full border border-gray-300 rounded-xl px-4 py-2
                           text-sm focus:outline-none focus:ring-2 
                           focus:ring-blue-400 resize-none"
              />
            </div>

            {/* Dates */}
            <div className="flex gap-3 mb-4">
              <div className="flex-1">
                <label className="block text-sm text-gray-600 mb-1">
                  From Date <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  value={form.from_date}
                  onChange={(e) => setForm({ ...form, from_date: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2
                             text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm text-gray-600 mb-1">
                  To Date <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  value={form.to_date}
                  onChange={(e) => setForm({ ...form, to_date: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2
                             text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>

            {/* Image URL */}
            <div className="mb-6">
              <label className="block text-sm text-gray-600 mb-1">
                Image URL
                <span className="text-gray-400 ml-1">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="Image ka link paste karein..."
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className="w-full border border-gray-300 rounded-xl px-4 py-2
                           text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <p className="text-xs text-gray-400 mt-1">
                💡 If you have a supporting document, paste its link here.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 border border-gray-200 text-gray-600 py-2
                           rounded-xl text-sm font-medium hover:bg-gray-50 
                           transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 bg-blue-700 text-white py-2 rounded-xl
                           text-sm font-medium hover:bg-blue-800 transition-all
                           disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}

export default StudentLeaves