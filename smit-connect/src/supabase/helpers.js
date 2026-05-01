// src/supabase/helpers.js

import { supabase } from './client'

// ✅ Admin login
export async function adminLogin(username, password) {
  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .eq('username', username)
    .eq('password', password)
    .single()

  if (error) return null
  return data
}

// ✅ Student exist check — signup ke liye

export async function checkStudentExists(cnic, rollNumber) {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('cnic', cnic.trim())
    .eq('roll_number', rollNumber.trim())
    // ✅ .single() hata diya — array aayega
    
  if (error || !data || data.length === 0) return null
  return data[0]
}

// ✅ Student register karo
export async function registerStudent(cnic, rollNumber, password) {
  const { data, error } = await supabase
    .from('students')
    .update({ password, is_registered: true })
    .eq('cnic', cnic.trim())
    .eq('roll_number', rollNumber.trim())
    .select()
    .single()

  if (error) return null
  return data
}

// ✅ Student login
export async function studentLogin(cnic, password) {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('cnic', cnic.trim())
    .eq('password', password)
    .eq('is_registered', true)   // ✅ Sirf registered student login kar sake
    .single()

  if (error) return null
  return data
}
// ✅ Sare students fetch karo
export async function getAllStudents() {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return []
  return data
}

// ✅ Bulk students add karo (Excel se)
export async function addStudentsBulk(students) {
  const { data, error } = await supabase
    .from('students')
    .insert(students)
    .select()

  if (error) return null
  return data
}

// ✅ Student delete karo
export async function deleteStudent(id) {
  const { error } = await supabase
    .from('students')
    .delete()
    .eq('id', id)

  if (error) return false
  return true
}

// ✅ Sare courses fetch karo
export async function getAllCourses() {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return []
  return data
}

// ✅ Course add karo
export async function addCourse(course) {
  const { data, error } = await supabase
    .from('courses')
    .insert(course)
    .select()
    .single()

  if (error) return null
  return data
}

// ✅ Course update karo
export async function updateCourse(id, updates) {
  const { data, error } = await supabase
    .from('courses')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return null
  return data
}

// ✅ Course delete karo
export async function deleteCourse(id) {
  const { error } = await supabase
    .from('courses')
    .delete()
    .eq('id', id)

  if (error) return false
  return true
}

// ✅ Sari leaves fetch karo (Admin ke liye)
export async function getAllLeaves() {
  const { data, error } = await supabase
    .from('leave')
    .select(`
      *,
      students (
        name,
        roll_number,
        cnic
      )
    `)
    .order('created_at', { ascending: false })

  if (error) return []
  return data
}

// ✅ Leave status update karo (approve/reject)
export async function updateLeaveStatus(id, status) {
  const { data, error } = await supabase
    .from('leave')
    .update({ status })
    .eq('id', id)
    .select()
    .single()

  if (error) return null
  return data
}

// ✅ Admin password reset
export async function resetAdminPassword(id, oldPassword, newPassword) {
  // Pehle old password check karo
  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .eq('id', id)
    .eq('password', oldPassword)
    .single()

  if (error || !data) return { success: false, message: 'The old password is incorrect!' }

  // Naya password set karo
  const { error: updateError } = await supabase
    .from('admins')
    .update({ password: newPassword })
    .eq('id', id)

  if (updateError) return { success: false, message: 'There was an issue updating the password!' }
  return { success: true, message: 'Password updated successfully!' }
}

// ✅ Naya admin add karo
export async function addNewAdmin(name, username, password) {
  // Pehle check karo username already exist toh nahi karta
  const { data: existing } = await supabase
    .from('admins')
    .select('id')
    .eq('username', username)
    .single()

  if (existing) return { success: false, message: 'This username already exists!' }

  const { error } = await supabase
    .from('admins')
    .insert({ name, username, password })

  if (error) return { success: false, message: 'There was an issue adding the admin!' }
  return { success: true, message: 'New admin added successfully' }
}

// ✅ Sare courses fetch karo (student ke liye)
export async function getCourses() {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return []
  return data
}

// ✅ Course apply karo
export async function applyForCourse(studentId, courseId) {
  // Pehle check karo already apply toh nahi kiya
  const { data: existing } = await supabase
    .from('applications')
    .select('id')
    .eq('student_id', studentId)
    .eq('course_id', courseId)
    .single()

  if (existing) return { success: false, message: 'You have already applied!' }

  const { error } = await supabase
    .from('applications')
    .insert({ student_id: studentId, course_id: courseId })

  if (error) return { success: false, message: 'There was an issue with the application!' }
  return { success: true, message: 'Applied successfully!' }
}

// ✅ Student ki applications fetch karo
export async function getStudentApplications(studentId) {
  const { data, error } = await supabase
    .from('applications')
    .select(`*, courses(name, status)`)
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })

  if (error) return []
  return data
}

// ✅ Leave submit karo
export async function submitLeave(leaveData) {
  const { error } = await supabase
    .from('leave')
    .insert(leaveData)

  if (error) return false
  return true
}

// ✅ Student ki leaves fetch karo
export async function getStudentLeaves(studentId) {
  const { data, error } = await supabase
    .from('leave')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })

  if (error) return []
  return data
}

// ✅ Avatar upload karo Supabase Storage mein
export async function uploadAvatar(studentId, file) {
  const fileExt = file.name.split('.').pop()
  const fileName = `${studentId}.${fileExt}`

  const { error } = await supabase.storage
    .from('avatars')
    .upload(fileName, file, { upsert: true })

  if (error) return null

  // ✅ Public URL lo
  const { data } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName)

  return data.publicUrl
}

// ✅ Avatar URL save karo student table mein
export async function updateStudentAvatar(studentId, avatarUrl) {
  const { data, error } = await supabase
    .from('students')
    .update({ avatar_url: avatarUrl })
    .eq('id', studentId)
    .select()
    .single()

  if (error) return null
  return data
}