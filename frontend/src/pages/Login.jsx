
import { useState } from 'react'
import {
  HeartPulse,
  LockKeyhole,
  UserRound,
  X,
  ArrowRight,
  AlertCircle,
  Mail,
  Phone,
  ArrowLeft,
  KeyRound,
} from 'lucide-react'
import { api, setAuthToken } from '../services/api'

export default function Login({ role = 'hospital', onClose, onLoginSuccess }) {
  const [mode, setMode] = useState('login')

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [generatedToken, setGeneratedToken] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const isPatient = role === 'patient'
  const isHospital = !isPatient

  const clearMessages = () => {
    setError('')
    setSuccess('')
  }

  const changeMode = (newMode) => {
    setMode(newMode)
    clearMessages()
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    clearMessages()
    setLoading(true)

    try {
      const response = await api.post('/api/auth/login', {
        identifier: identifier.trim(),
        password,
      })

      if (response.role !== role) {
        throw new Error(
          `This account belongs to the ${response.role} portal.`
        )
      }

      setAuthToken(response.access_token)

      const user = await api.get('/api/auth/me')
      onLoginSuccess(user)
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (event) => {
    event.preventDefault()
    clearMessages()

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/api/auth/patient-signup', {
        name: name.trim(),
        contact_number: phone.trim(),
        email: email.trim(),
        password,
      })

      setIdentifier(email.trim())
      setPassword('')
      setConfirmPassword('')
      setSuccess(
        response.message || 'Account created successfully. Please sign in.'
      )
      setMode('login')
    } catch (err) {
      setError(err.message || 'Unable to create your account.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (event) => {
    event.preventDefault()
    clearMessages()
    setLoading(true)

    try {
      const response = await api.post('/api/auth/forgot-password', {
        identifier: identifier.trim(),
      })

      if (!response.reset_token) {
        throw new Error(
          'No active account found. Check your details or contact your hospital.'
        )
      }

      setGeneratedToken(response.reset_token)
      setResetToken(response.reset_token)
      setSuccess(
        'Prototype reset token generated. Copy it and continue to reset your password.'
      )
    } catch (err) {
      setError(err.message || 'Unable to generate reset token.')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (event) => {
    event.preventDefault()
    clearMessages()

    if (newPassword.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/api/auth/reset-password', {
        token: resetToken.trim(),
        new_password: newPassword,
      })

      setSuccess(
        response.message || 'Password reset successfully. Please sign in.'
      )

      setPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setResetToken('')
      setGeneratedToken('')
      setMode('login')
    } catch (err) {
      setError(err.message || 'Unable to reset password.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full bg-transparent text-sm outline-none'

  const fieldClass =
    'flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100'

  const labelClass =
    'mb-2 block text-sm font-semibold text-slate-700'

  const primaryButtonClass =
    'flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-teal-800 disabled:opacity-60'

  const renderPasswordField = (
    label,
    value,
    setter,
    placeholder,
    autoComplete = 'new-password'
  ) => (
    <div>
      <label className={labelClass}>{label}</label>
      <div className={fieldClass}>
        <LockKeyhole size={18} className="text-slate-400" />
        <input
          type="password"
          value={value}
          onChange={(event) => setter(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          minLength={8}
          maxLength={128}
          className={inputClass}
        />
      </div>
    </div>
  )

  const renderIdentifierField = () => (
    <div>
      <label className={labelClass}>
        {isHospital ? 'Hospital email' : 'Email, mobile number or name'}
      </label>
      <div className={fieldClass}>
        <UserRound size={18} className="text-slate-400" />
        <input
          type={isHospital ? 'email' : 'text'}
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          placeholder={
            isHospital
              ? 'Enter hospital email'
              : 'Enter email, mobile or full name'
          }
          autoComplete="username"
          required
          className={inputClass}
        />
      </div>
    </div>
  )

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose()
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="bg-[#102b43] px-7 py-6 text-white">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="absolute right-5 top-5 rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close login"
          >
            <X size={19} />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500">
              <HeartPulse size={25} />
            </div>
            <div>
              <h2 className="text-lg font-bold">CareSync Medical</h2>
              <p className="text-[10px] tracking-[2px] text-teal-200">
                SECURE PORTAL ACCESS
              </p>
            </div>
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[2px] text-teal-300">
            {isHospital ? 'Healthcare team' : 'Patient access'}
          </p>

          <h3 className="mt-2 text-2xl font-bold">
            {isHospital
              ? 'Hospital sign in'
              : mode === 'login'
                ? 'Patient sign in'
                : mode === 'signup'
                  ? 'Create patient account'
                  : mode === 'forgot'
                    ? 'Forgot password'
                    : 'Reset password'}
          </h3>

          <p className="mt-2 text-sm text-slate-300">
            {isHospital
              ? 'Sign in to manage care coordination and AI-assisted workflows.'
              : mode === 'login'
                ? 'Access your personal post-discharge care information.'
                : mode === 'signup'
                  ? 'Create an account linked to your hospital patient record.'
                  : mode === 'forgot'
                    ? 'Generate a prototype password-reset token.'
                    : 'Choose a new password for your account.'}
          </p>
        </div>

        <form
          onSubmit={
            mode === 'login'
              ? handleLogin
              : mode === 'signup'
                ? handleSignup
                : mode === 'forgot'
                  ? handleForgotPassword
                  : handleResetPassword
          }
          className="space-y-5 p-7"
        >
          {mode === 'signup' && (
            <>
              <div>
                <label className={labelClass}>Full name</label>
                <div className={fieldClass}>
                  <UserRound size={18} className="text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Enter your registered patient name"
                    required
                    minLength={2}
                    maxLength={150}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Registered mobile number</label>
                <div className={fieldClass}>
                  <Phone size={18} className="text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Enter your hospital-registered number"
                    required
                    minLength={10}
                    maxLength={20}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Email address</label>
                <div className={fieldClass}>
                  <Mail size={18} className="text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter your email"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {renderPasswordField(
                'Password',
                password,
                setPassword,
                'Create a password'
              )}

              {renderPasswordField(
                'Confirm password',
                confirmPassword,
                setConfirmPassword,
                'Re-enter your password'
              )}
            </>
          )}

          {mode === 'login' && (
            <>
              {renderIdentifierField()}

              {renderPasswordField(
                'Password',
                password,
                setPassword,
                'Enter your password',
                'current-password'
              )}

              {isPatient && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('')
                      changeMode('forgot')
                    }}
                    className="text-sm font-semibold text-teal-700 hover:text-teal-900"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
            </>
          )}

          {mode === 'forgot' && (
            <>
              {renderIdentifierField()}

              <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Prototype mode: the reset token will appear here after
                generation. Email delivery is not configured.
              </p>

              {generatedToken && (
                <div className="rounded-xl border border-teal-200 bg-teal-50 p-3">
                  <label className="mb-2 block text-xs font-bold text-teal-800">
                    Your prototype reset token
                  </label>
                  <div className="break-all text-sm font-medium text-slate-800">
                    {generatedToken}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setResetToken(generatedToken)
                      changeMode('reset')
                    }}
                    className="mt-3 text-sm font-bold text-teal-800 underline"
                  >
                    Continue to reset password
                  </button>
                </div>
              )}
            </>
          )}

          {mode === 'reset' && (
            <>
              <div>
                <label className={labelClass}>Reset token</label>
                <div className={fieldClass}>
                  <KeyRound size={18} className="text-slate-400" />
                  <input
                    type="text"
                    value={resetToken}
                    onChange={(event) => setResetToken(event.target.value)}
                    placeholder="Paste your reset token"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {renderPasswordField(
                'New password',
                newPassword,
                setNewPassword,
                'Enter your new password'
              )}

              {renderPasswordField(
                'Confirm new password',
                confirmPassword,
                setConfirmPassword,
                'Confirm your new password'
              )}
            </>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
              {success}
            </div>
          )}

          {!(mode === 'forgot' && generatedToken) && (
            <button
              type="submit"
              disabled={loading}
              className={primaryButtonClass}
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Continue to portal'
                  : mode === 'signup'
                    ? 'Create account'
                    : mode === 'forgot'
                      ? 'Generate reset token'
                      : 'Reset password'}

              {!loading && <ArrowRight size={17} />}
            </button>
          )}

          {isPatient && (
            <div className="space-y-3 text-center">
              {mode === 'login' && (
                <p className="text-sm text-slate-500">
                  New patient?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setPassword('')
                      setConfirmPassword('')
                      changeMode('signup')
                    }}
                    className="font-bold text-teal-700 hover:text-teal-900"
                  >
                    Create account
                  </button>
                </p>
              )}

              {mode !== 'login' && (
                <button
                  type="button"
                  onClick={() => {
                    setPassword('')
                    setNewPassword('')
                    setConfirmPassword('')
                    setGeneratedToken('')
                    changeMode('login')
                  }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900"
                >
                  <ArrowLeft size={15} />
                  Back to patient login
                </button>
              )}
            </div>
          )}

          <p className="text-center text-xs text-slate-400">
            Secure, role-based access to CareSync Medical
          </p>
        </form>
      </div>
    </div>
  )
}
