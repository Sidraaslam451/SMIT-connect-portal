// src/components/admin/LeaveManagement.jsx

import { useState, useEffect } from 'react'
import { getAllLeaves, updateLeaveStatus } from '../../supabase/helpers'

function LeaveManagement() {
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLeave, setSelectedLeave] = useState(null)
  const [filter, setFilter] = useState('all')
  const [message, setMessage] = useState({ text: '', type: '' })
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchLeaves()
  }, [])

  const fetchLeaves = async () => {
    setLoading(true)
    const data = await getAllLeaves()
    setLeaves(data)
    setLoading(false)
  }

  const showMessage = (text, type) => {
    setMessage({ text, type })
    setTimeout(() => setMessage({ text: '', type: '' }), 3000)
  }

  // ✅ Approve ya Reject karo
  const handleStatusUpdate = async (id, status) => {
    setUpdating(true)
    const updated = await updateLeaveStatus(id, status)

    if (updated) {
      showMessage(
        status === 'approved' ? 'Leave approved' : 'Leave rejected',
        status === 'approved' ? 'success' : 'error'
      )
      fetchLeaves()
      setSelectedLeave(null)
    } else {
      showMessage('Update failed', 'error')
    }
    setUpdating(false)
  }

  // ✅ Filter leaves
  const filteredLeaves = leaves.filter((l) => {
    if (filter === 'all') return true
    return l.status === filter
  })

  // ✅ Status badge color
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

  // ✅ Stats count karo
  const stats = {
    all:      leaves.length,
    pending:  leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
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

      {/* ✅ Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total',    value: stats.all,      color: 'blue',   icon: '📋' },
          { label: 'Pending',  value: stats.pending,  color: 'yellow', icon: '⏳' },
          { label: 'Approved', value: stats.approved, color: 'green',  icon: '✅' },
          { label: 'Rejected', value: stats.rejected, color: 'red',    icon: '❌' },
        ].map((stat) => (
          <div key={stat.label}
               className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <p className="text-2xl mb-1">{stat.icon}</p>
            <p className="text-2xl font-bold text-gray-700">{stat.value}</p>
            <p className="text-gray-400 text-xs">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ✅ Filter tabs + Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

        {/* Filter tabs */}
        <div className="flex gap-1 p-4 border-b border-gray-100">
          {['all', 'pending', 'approved', 'rejected'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium 
                          capitalize transition-all
                ${filter === f
                  ? 'bg-blue-700 text-white'
                  : 'text-gray-500 hover:bg-gray-100'
                }`}
            >
              {f} ({stats[f] ?? leaves.length})
            </button>
          ))}
        </div>

        {/* Table */}
        {loading ? (
          <div className="p-12 text-center text-gray-400">
            ⏳ Leaves are loading !
          </div>
        ) : filteredLeaves.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-4xl mb-3">📝</p>
            <p className="font-medium text-gray-600">No leave requests.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">Student</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">Reason</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">Dates</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredLeaves.map((leave) => (
                  <tr key={leave.id}
                      className="hover:bg-gray-50 transition-all">

                    {/* Student info */}
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-700">
                        {leave.students?.name || 'Unknown'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {leave.students?.roll_number}
                      </p>
                    </td>

                    {/* Reason */}
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 max-w-xs truncate">
                        {leave.reason}
                      </p>
                    </td>

                    {/* Dates */}
                    <td className="px-6 py-4">
                      <p className="text-xs text-gray-500">
                        {leave.from_date}
                      </p>
                      <p className="text-xs text-gray-400">
                        to {leave.to_date}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className={`text-xs px-3 py-1 rounded-full 
                                       font-medium ${getStatusStyle(leave.status)}`}>
                        {getStatusLabel(leave.status)}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedLeave(leave)}
                        className="bg-blue-50 text-blue-700 px-3 py-1 
                                   rounded-lg text-sm font-medium 
                                   hover:bg-blue-100 transition-all"
                      >
                        👁️ Details
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ✅ Detail Popup */}
      {selectedLeave && (
        <div className="fixed inset-0 bg-black/50 flex items-center 
                        justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">

            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-700">
                📝 Leave Details
              </h3>
              <button
                onClick={() => setSelectedLeave(null)}
                className="text-gray-400 hover:text-gray-600 w-8 h-8 
                           flex items-center justify-center hover:bg-gray-100 
                           rounded-lg transition-all"
              >
                ✕
              </button>
            </div>

            {/* Student info */}
            <div className="bg-blue-50 rounded-xl p-4 mb-4">
              <p className="text-sm font-semibold text-blue-700">
                👨‍🎓 {selectedLeave.students?.name}
              </p>
              <p className="text-xs text-blue-500 mt-1">
                Roll: {selectedLeave.students?.roll_number} | 
                CNIC: {selectedLeave.students?.cnic}
              </p>
            </div>

            {/* Details */}
            <div className="space-y-3 mb-4">
              <div>
                <p className="text-xs text-gray-400 mb-1">Reason</p>
                <p className="text-sm text-gray-700 bg-gray-50 
                              rounded-xl px-4 py-3">
                  {selectedLeave.reason}
                </p>
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <p className="text-xs text-gray-400 mb-1">From Date</p>
                  <p className="text-sm text-gray-700 bg-gray-50 
                                rounded-xl px-4 py-3">
                    {selectedLeave.from_date}
                  </p>
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400 mb-1">To Date</p>
                  <p className="text-sm text-gray-700 bg-gray-50 
                                rounded-xl px-4 py-3">
                    {selectedLeave.to_date}
                  </p>
                </div>
              </div>

              {/* Image */}
              {selectedLeave.image_url && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Attached Image</p>
                  <img
                    src={selectedLeave.image_url}
                    alt="Leave attachment"
                    className="w-full rounded-xl object-cover max-h-40"
                  />
                </div>
              )}

              {/* Current status */}
              <div>
                <p className="text-xs text-gray-400 mb-1">Current Status</p>
                <span className={`text-xs px-3 py-1 rounded-full font-medium
                                 ${getStatusStyle(selectedLeave.status)}`}>
                  {getStatusLabel(selectedLeave.status)}
                </span>
              </div>
            </div>

            {/* Approve / Reject buttons */}
            {selectedLeave.status === 'pending' && (
              <div className="flex gap-3">
                <button
                  onClick={() => handleStatusUpdate(selectedLeave.id, 'rejected')}
                  disabled={updating}
                  className="flex-1 bg-red-50 text-red-600 py-3 rounded-xl
                             text-sm font-medium hover:bg-red-100 transition-all
                             disabled:opacity-50"
                >
                  ❌ Reject
                </button>
                <button
                  onClick={() => handleStatusUpdate(selectedLeave.id, 'approved')}
                  disabled={updating}
                  className="flex-1 bg-green-600 text-white py-3 rounded-xl
                             text-sm font-medium hover:bg-green-700 transition-all
                             disabled:opacity-50"
                >
                  ✅ Approve
                </button>
              </div>
            )}

            {/* Already decided */}
            {selectedLeave.status !== 'pending' && (
              <div className={`text-center py-3 rounded-xl text-sm font-medium
                ${selectedLeave.status === 'approved'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-700'
                }`}>
                This leave is already  {selectedLeave.status} exits .
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  )
}

export default LeaveManagement