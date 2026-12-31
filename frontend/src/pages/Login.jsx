import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'
import { apiRequest, clearSession } from '../api'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('Administrator')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()

    if (loading) return
    setError('')

    const trimmedEmail = email.trim()

    if (!trimmedEmail || !password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)
    clearSession()

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          username: trimmedEmail,
          password,
        }),
      })

      const roleLabels = {
        ADMIN: 'Administrator',
        FACULTY_ADVISOR: 'Faculty Advisor',
        COORDINATOR: 'Department Coordinator',
      }

      const accountRole = roleLabels[data.user?.role]

      if (!accountRole) {
        throw new Error('This account role is not supported by this interface.')
      }

      if (role !== accountRole) {
        throw new Error('Unable to sign in with the provided details.')
      }

      const user = {
        id: data.user.id,
        name: data.user.full_name,
        email: data.user.email,
        role: accountRole,
        backendRole: data.user.role,
      }

      sessionStorage.setItem('beaconToken', data.access_token)
      localStorage.setItem('beaconUser', JSON.stringify(user))

      navigate('/dashboard', { replace: true })
    } catch (err) {
      clearSession()

      setError(
        err instanceof TypeError
          ? 'Cannot reach the backend. Check that the API server is running.'
          : err.message || 'Unable to sign in. Check your email, password, and selected role.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      {/* Left side - Branding Hero (Remove this block if your CSS is single-panel) */}
      <div className="login-image">
        <div className="login-image-overlay">
          <h1>BEACON</h1>
          <h2>
            AI-Powered Early Warning System
            <br />
            for Student Dropout Prediction
          </h2>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="login-container">
        <div className="login-box">

          {/* Login Heading */}
          <div className="login-heading">
            <p>BEACON SYSTEM</p>
            <h1>Welcome Back</h1>
            <span>Sign in to access the BEACON system</span>
          </div>

          <form onSubmit={handleLogin}>

            {/* Email Field */}
            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            {/* Password Field */}
            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {/* Role Selection */}
            <div className="role-section">
              <label>Login as</label>
              <div className="role-options">
                <button
                  type="button"
                  className={role === 'Administrator' ? 'role-card active' : 'role-card'}
                  onClick={() => setRole('Administrator')}
                  aria-pressed={role === 'Administrator'}
                >
                  <strong>Administrator</strong>
                </button>

                <button
                  type="button"
                  className={role === 'Faculty Advisor' ? 'role-card active' : 'role-card'}
                  onClick={() => setRole('Faculty Advisor')}
                  aria-pressed={role === 'Faculty Advisor'}
                >
                  <strong>Faculty Advisor</strong>
                </button>

                <button
                  type="button"
                  className={role === 'Department Coordinator' ? 'role-card active' : 'role-card'}
                  onClick={() => setRole('Department Coordinator')}
                  aria-pressed={role === 'Department Coordinator'}
                >
                  <strong>Department Coordinator</strong>
                </button>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'SIGNING IN...' : 'LOGIN'}
              <span aria-hidden="true">→</span>
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}

export default Login