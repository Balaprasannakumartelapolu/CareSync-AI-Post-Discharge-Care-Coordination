
import { useState } from 'react'
import {
  HeartPulse,
  LockKeyhole,
  UserRound,
  X,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'
import { api, setAuthToken } from '../services/api'

export default function Login({ role = 'hospital', onClose, onLoginSuccess }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isHospital = role === 'hospital'

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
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

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose()
      }}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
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
            {isHospital ? 'Hospital sign in' : 'Patient sign in'}
          </h3>
          <p className="mt-2 text-sm text-slate-300">
            {isHospital
              ? 'Sign in to manage care coordination and AI-assisted workflows.'
              : 'Sign in to view your personal post-discharge care information.'}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5 p-7">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              {isHospital ? 'Hospital email' : 'Patient ID'}
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
              <UserRound size={18} className="text-slate-400" />
              <input
                type={isHospital ? 'email' : 'text'}
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder={isHospital ? 'Enter hospital email' : 'Enter Patient ID'}
                autoComplete="username"
                required
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
              <LockKeyhole size={18} className="text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !identifier.trim() || !password}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-teal-800 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Continue to portal'}
            {!loading && <ArrowRight size={17} />}
          </button>

          <p className="text-center text-xs text-slate-400">
            Secure, role-based access to CareSync Medical
          </p>
        </form>
      </div>
    </div>
  )
}
