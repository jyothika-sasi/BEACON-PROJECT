import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../api'

function Students() {
  const navigate = useNavigate()

  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [searchTerm, setSearchTerm] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All')

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('beaconUser') || 'null')
  } catch {
    user = null
  }

  const role = user?.role || ''

  useEffect(() => {
    let ignore = false

    async function loadStudents() {
      setLoading(true)
      setError('')

      try {
        const data = await apiRequest('/students/')

        if (!Array.isArray(data)) {
          throw new Error('The backend returned an unexpected response.')
        }

        if (!ignore) {
          setStudents(data)
        }
      } catch (err) {
        if (!ignore) {
          setStudents([])
          setError(
            err instanceof TypeError
              ? 'Cannot reach the backend. Check that it is running.'
              : err.message || 'Could not load students.'
          )
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadStudents()

    return () => {
      ignore = true
    }
  }, [reloadKey])

  const departments = useMemo(
    () =>
      [...new Set(students.map((student) => student.department))]
        .filter(Boolean)
        .sort(),
    [students]
  )

  const filteredStudents = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return students.filter((student) => {
      const matchesSearch =
        student.full_name.toLowerCase().includes(search) ||
        student.student_id.toLowerCase().includes(search)

      const matchesDepartment =
        departmentFilter === 'All' ||
        student.department === departmentFilter

      return matchesSearch && matchesDepartment
    })
  }, [students, searchTerm, departmentFilter])

  const pageTitle =
    role === 'Faculty Advisor'
      ? 'My Students'
      : role === 'Department Coordinator'
        ? 'Department Students'
        : 'Students'

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">STUDENT MANAGEMENT</p>
          <h2>{pageTitle}</h2>
          <p>
            Student records loaded from the BEACON backend.
            Your account determines which students you can access.
          </p>
        </div>

        <div className="page-header-actions">
          <div className="page-header-stat">
            <span>Students shown</span>
            <strong>{filteredStudents.length}</strong>
          </div>

          <button
            type="button"
            className="back-button"
            disabled={loading}
            onClick={() => setReloadKey((value) => value + 1)}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      <section className="filter-card">
        <div className="filter-row">
          <div className="search-box">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search by student name or ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="filter-control">
            <label htmlFor="student-department">Department</label>
            <select
              id="student-department"
              value={departmentFilter}
              onChange={(event) =>
                setDepartmentFilter(event.target.value)
              }
            >
              <option value="All">All accessible departments</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="clear-filter-button"
            title="Clear filters"
            onClick={() => {
              setSearchTerm('')
              setDepartmentFilter('All')
            }}
          >
            <i className="bi bi-arrow-counterclockwise"></i>
          </button>
        </div>
      </section>

      {error && (
        <div role="alert" className="form-info-box">
          <div>
            <strong>Could not load student records</strong>
            <p>{error}</p>

            <button
              type="button"
              className="back-button"
              onClick={() => navigate('/login')}
            >
              Return to login
            </button>
          </div>
        </div>
      )}

      <section className="students-page-card">
        <div className="students-page-card-header">
          <div>
            <h3>Student Register</h3>
            <p>
              Academic indicators and risk results will be connected next.
            </p>
          </div>

          <div className="table-count">
            {filteredStudents.length} student
            {filteredStudents.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="students-page-table-wrapper">
          <table className="students-page-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Department</th>
                <th>Programme</th>
                <th>Batch</th>
                <th>Semester</th>
                <th>Class</th>
                <th>Risk result</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">Loading student records...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-students">
                    {error
                      ? 'Records could not be loaded.'
                      : 'No accessible students match your search.'}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="student-page-cell">
                        <div className="student-page-avatar">
                          {student.full_name
                            .trim()
                            .split(/\s+/)
                            .map((word) => word[0])
                            .join('')
                            .substring(0, 2)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>{student.full_name}</strong>
                          <span>{student.student_id}</span>
                        </div>
                      </div>
                    </td>

                    <td>{student.department}</td>
                    <td>{student.program || '—'}</td>
                    <td>{student.batch || '—'}</td>

                    <td>
                      <span className="semester-badge">
                        S{student.semester}
                      </span>
                    </td>

                    <td>
                      <span className="semester-badge">
                        {student.class_name || '—'}
                      </span>
                    </td>

                    <td>Not connected yet</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Students