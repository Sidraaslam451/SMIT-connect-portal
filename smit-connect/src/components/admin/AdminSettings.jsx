// src/components/admin/AdminSettings.jsx

import { useState } from 'react'
import { useSelector } from 'react-redux'
import { resetAdminPassword, addNewAdmin } from '../../supabase/helpers'

function AdminSettings() {
  const { user } = useSelector((state) => state.auth)

  // ✅ Password reset form
  const [passForm, setPassForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passLoading, setPassLoading] = useState(false)
  const [passMessage, setPassMessage] = useState({ text: '', type: '' })

  // ✅ New admin form
  const [adminForm, setAdminForm] = useState({
    name: '',
    username: '',
    password: '',
  })
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminMessage, setAdminMessage] = useState({ text: '', type: '' })

  const showPassMessage = (text, type) => {
    setPassMessage({ text, type })
    setTimeout(() => setPassMessage({ text: '', type: '' }), 3000)
  }

  const showAdminMessage = (text, type) => {
    setAdminMessage({ text, type })
    setTimeout(() => setAdminMessage({ text: '', type: '' }), 3000)
  }

  // ✅ Password reset handle
  const handlePasswordReset = async () => {
    if (!passForm.oldPassword || !passForm.newPassword || !passForm.confirmPassword) {
      showPassMessage('All fields are required!', 'error')
      return
    }

    if (passForm.newPassword !== passForm.confirmPassword) {
      showPassMessage('New password and confirm password do not match!', 'error')
      return
    }

    if (passForm.newPassword.length < 6) {
      showPassMessage('New password should be at least 6 characters long!', 'error')
      return
    }

    if (passForm.oldPassword === passForm.newPassword) {
      showPassMessage('Old and new passwords cannot be the same!', 'error')
      return
    }

    setPassLoading(true)
    const result = await resetAdminPassword(
      user.id,
      passForm.oldPassword,
      passForm.newPassword
    )

    showPassMessage(result.message, result.success ? 'success' : 'error')

    if (result.success) {
      setPassForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
    }

    setPassLoading(false)
  }

  // ✅ New admin handle
  const handleAddAdmin = async () => {
    if (!adminForm.name || !adminForm.username || !adminForm.password) {
      showAdminMessage('All fields are required!', 'error')
      return
    }

    if (adminForm.password.length < 6) {
      showAdminMessage('Password should be at least 6 characters long!', 'error')
      return
    }

    setAdminLoading(true)
    const result = await addNewAdmin(
      adminForm.name,
      adminForm.username,
      adminForm.password
    )

    showAdminMessage(result.message, result.success ? 'success' : 'error')

    if (result.success) {
      setAdminForm({ name: '', username: '', password: '' })
    }

    setAdminLoading(false)
  }

  return (
    <div className="space-y-6">

      {/* ✅ Current admin info */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-700 rounded-2xl flex items-center 
                          justify-center">
            <span className="text-white font-bold text-xl">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-700">
              {user?.name}
            </h2>
            <p className="text-gray-400 text-sm">
              @{user?.username}
            </p>
            <span className="text-xs bg-blue-100 text-blue-700 
                             px-3 py-0.5 rounded-full mt-1 inline-block">
              Admin
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* ✅ Password Reset Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-700 mb-1">
            🔒 Password Reset
          </h3>
          <p className="text-gray-400 text-sm mb-6">
            Change your password regularly to keep your account secure.
          </p>

          {/* Message */}
          {passMessage.text && (
            <div className={`px-4 py-3 rounded-xl text-sm font-medium mb-4
              ${passMessage.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
              {passMessage.type === 'success' ? '✅' : '❌'} {passMessage.text}
            </div>
          )}

          {/* Old password */}
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">
              Old Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={passForm.oldPassword}
              onChange={(e) => setPassForm({ ...passForm, oldPassword: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* New password */}
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">
              New Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={passForm.newPassword}
              onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Confirm password */}
          <div className="mb-6">
            <label className="block text-sm text-gray-600 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={passForm.confirmPassword}
              onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <button
            onClick={handlePasswordReset}
            disabled={passLoading}
            className="w-full bg-blue-700 text-white py-2 rounded-xl
                       text-sm font-medium hover:bg-blue-800 transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {passLoading ? 'Updating password...' : '🔒 Update Password'}
          </button>
        </div>

        {/* ✅ Add New Admin Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-700 mb-1">
            👤 Add new admin
          </h3>
          <p className="text-gray-400 text-sm mb-6">
            Add new admin to manage courses and leaves.
          </p>

          {/* Message */}
          {adminMessage.text && (
            <div className={`px-4 py-3 rounded-xl text-sm font-medium mb-4
              ${adminMessage.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
              {adminMessage.type === 'success' ? '✅' : '❌'} {adminMessage.text}
            </div>
          )}

          {/* Name */}
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">
              Name
            </label>
            <input
              type="text"
              placeholder="e.g. Ali Ahmed"
              value={adminForm.name}
              onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Username */}
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">
              Username
            </label>
            <input
              type="text"
              placeholder="e.g. ali_admin"
              value={adminForm.username}
              onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block text-sm text-gray-600 mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={adminForm.password}
              onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <button
            onClick={handleAddAdmin}
            disabled={adminLoading}
            className="w-full bg-green-600 text-white py-2 rounded-xl
                       text-sm font-medium hover:bg-green-700 transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {adminLoading ? 'Adding admin...' : '👤 Add new admin'}
          </button>
        </div>

      </div>
    </div>
  )
}

export default AdminSettings