// src/components/ProtectedRoute.jsx

import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, allowedRole }) {
  const { isLoggedIn, role } = useSelector((state) => state.auth)

  // ✅ Login nahi hai toh Login page par bhejo
  if (!isLoggedIn) {
    return <Navigate to="/login" />
  }

  // ✅ Role match nahi toh wapas bhejo
  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/login" />
  }

  // ✅ Sab theek hai toh page dikhao
  return children
}

export default ProtectedRoute