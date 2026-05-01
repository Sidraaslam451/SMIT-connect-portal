// src/components/admin/StudentManagement.jsx

import { useState, useEffect } from 'react'
import * as XLSX from 'xlsx'
import { getAllStudents, addStudentsBulk, deleteStudent } from '../../supabase/helpers'

function StudentManagement() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })
  const [search, setSearch] = useState('')

  // ✅ Page load par students fetch karo
  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    setLoading(true)
    const data = await getAllStudents()
    setStudents(data)
    setLoading(false)
  }

  // ✅ Message dikhao aur 3 second mein hide karo
  const showMessage = (text, type) => {
    setMessage({ text, type })
    setTimeout(() => setMessage({ text: '', type: '' }), 3000)
  }

  // ✅ Excel file upload handle karo
  const handleExcelUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)

    try {
      // Excel file read karo
      const reader = new FileReader()
      reader.onload = async (event) => {
        const workbook = XLSX.read(event.target.result, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const sheet = workbook.Sheets[sheetName]
        const rows = XLSX.utils.sheet_to_json(sheet)

        // ✅ Excel rows ko Supabase format mein convert karo
        const studentsData = rows.map((row) => ({
          name: row['Name'] || row['name'] || '',
          cnic: String(row['CNIC'] || row['cnic'] || '').trim(),
          roll_number: String(row['Roll Number'] || row['roll_number'] || '').trim(),
        }))

        // ✅ Khali rows hata do
        const validStudents = studentsData.filter(
          (s) => s.name && s.cnic && s.roll_number
        )

        if (validStudents.length === 0) {
          showMessage('No valid data found in the Excel file!', 'error')
          setUploading(false)
          return
        }

        // ✅ Supabase mein add karo
        const result = await addStudentsBulk(validStudents)

        if (result) {
          showMessage(`${validStudents.length} students successfully added`, 'success')
          fetchStudents()
        } else {
          showMessage('There was an issue with the upload! The CNIC or Roll Number may be duplicated.”', 'error')
        }

        setUploading(false)
      }
      reader.readAsBinaryString(file)
    } catch (err) {
      showMessage('There was an issue reading the file', 'error')
      setUploading(false)
    }

    // Input reset karo
    e.target.value = ''
  }

  // ✅ Student delete karo
  const handleDelete = async (id, name) => {
    if (!window.confirm(`${name} Do you want to delete it??`)) return

    const success = await deleteStudent(id)
    if (success) {
      showMessage(`${name} Deleted successfully!`, 'success')
      fetchStudents()
    } else {
      showMessage('There was an issue deleting it!', 'error')
    }
  }

  // ✅ Search filter
  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.cnic.includes(search) ||
    s.roll_number.toLowerCase().includes(search.toLowerCase())
  )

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
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center 
                        justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-700">
              👨‍🎓 Student Management
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Total: {students.length} students
            </p>
          </div>

          {/* ✅ Excel upload button */}
          <div className="flex items-center gap-3">
            <label className={`flex items-center gap-2 px-4 py-2 rounded-xl 
                              text-sm font-medium cursor-pointer transition-all
                              ${uploading
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-blue-700 text-white hover:bg-blue-800'
                              }`}>
              {uploading ? '⏳ uploading' : '📤 Excel Upload'}
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleExcelUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            {/* ✅ Sample Excel download */}
            <button
              onClick={downloadSample}
              className="flex items-center gap-2 px-4 py-2 rounded-xl
                         text-sm font-medium border border-gray-200 
                         text-gray-600 hover:bg-gray-50 transition-all"
            >
              📥 Sample Excel
            </button>
          </div>
        </div>

        {/* Excel format hint */}
        <div className="mt-4 bg-blue-50 rounded-xl px-4 py-3">
          <p className="text-blue-700 text-xs">
            📋 The Excel file should contain these columns: 
            <span className="font-bold"> Name, CNIC, Roll Number</span>
          </p>
        </div>
      </div>

      {/* ✅ Search + Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

        {/* Search */}
        <div className="p-4 border-b border-gray-100">
          <input
            type="text"
            placeholder="🔍 Search by Name, CNIC, or Roll Number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2
                       text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* Table */}
        {loading ? (
          <div className="p-12 text-center text-gray-400">
            ⏳ Students are loading:
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-4xl mb-3">👨‍🎓</p>
            <p className="font-medium">No student found.</p>
            <p className="text-sm mt-1">Add students by uploading an Excel file.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">#</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">Name</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">CNIC</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">Roll Number</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold 
                                 text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredStudents.map((student, index) => (
                  <tr key={student.id} 
                      className="hover:bg-gray-50 transition-all">
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full 
                                        flex items-center justify-center">
                          <span className="text-blue-700 font-semibold text-sm">
                            {student.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {student.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {student.cnic}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {student.roll_number}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-3 py-1 rounded-full font-medium
                        ${student.is_registered
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                        }`}>
                        {student.is_registered ? '✅ Registered' : '⏳ Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDelete(student.id, student.name)}
                        className="text-red-500 hover:text-red-700 text-sm 
                                   font-medium transition-all hover:bg-red-50 
                                   px-3 py-1 rounded-lg"
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ✅ Sample Excel download function
function downloadSample() {
  const sampleData = [
    { Name: 'Ali Ahmed', CNIC: '4210112345671', 'Roll Number': 'SMIT-2024-001' },
    { Name: 'Sara Khan', CNIC: '4210198765432', 'Roll Number': 'SMIT-2024-002' },
    { Name: 'Usman Ali', CNIC: '4210156789012', 'Roll Number': 'SMIT-2024-003' },
  ]

  const ws = XLSX.utils.json_to_sheet(sampleData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Students')
  XLSX.writeFile(wb, 'SMIT_Students_Sample.xlsx')
}

export default StudentManagement