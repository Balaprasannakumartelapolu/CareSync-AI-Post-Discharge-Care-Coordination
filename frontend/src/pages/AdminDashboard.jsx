
import { useEffect, useState } from 'react'
import {
  ShieldCheck,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  LogOut,
  AlertCircle,
  Loader2,
  Activity,
} from 'lucide-react'
import { api } from '../services/api'

export default function AdminDashboard({ user, onLogout }) {
  const [hospitals, setHospitals] = useState([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadRegistrations() {
    setLoading(true)
    setError('')

    try {
      const data = await api.get('/api/auth/admin/hospital-registrations')
      setHospitals(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load registrations.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRegistrations()
  }, [])

  async function updateApproval(hospital, approvalStatus) {
    const action = approvalStatus === 'approved' ? 'approve' : 'reject'

    if (!window.confirm(`Are you sure you want to ${action} ${hospital.hospital_name}?`)) {
      return
    }

    setProcessingId(hospital.user_id)
    setError('')
    setSuccess('')

    try {
      await api.patch(
        `/api/auth/admin/hospital-registrations/${hospital.user_id}`,
        { approval_status: approvalStatus }
      )

      setSuccess(
        `${hospital.hospital_name} has been ${approvalStatus}.`
      )

      await loadRegistrations()
    } catch (err) {
      setError(err.message || `Unable to ${action} hospital.`)
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f8fb] text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-700 p-3 text-white">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                CareSync Medical
              </h1>
              <p className="text-xs text-slate-500">
                Platform Administration
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-7 px-5 py-9 sm:px-8">
        <section className="rounded-3xl bg-[#102b43] p-7 text-white sm:p-9">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-teal-300">
                Central administration
              </p>
              <h2 className="mt-3 text-3xl font-bold">
                Hospital Management
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                Review hospital registration requests and manage access
                to the CareSync Medical platform.
              </p>
              <p className="mt-4 text-xs text-slate-300">
                Signed in as {user?.email || 'Platform Administrator'}
              </p>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-teal-300">
              <Building2 size={34} />
            </div>
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Pending approvals</p>
              <Clock className="text-amber-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {loading ? '—' : hospitals.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Administrator</p>
              <ShieldCheck className="text-teal-700" size={21} />
            </div>
            <p className="mt-3 text-lg font-bold text-slate-900">
              Authorized
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Platform status</p>
              <Activity className="text-emerald-600" size={21} />
            </div>
            <p className="mt-3 text-lg font-bold text-slate-900">
              Connected
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-slate-900">
                Hospital registration requests
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Review and authorize new hospital accounts.
              </p>
            </div>

            <button
              onClick={loadRegistrations}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 p-14 text-sm text-slate-500">
              <Loader2 className="animate-spin" size={20} />
              Loading hospital registrations...
            </div>
          ) : hospitals.length === 0 ? (
            <div className="p-14 text-center">
              <CheckCircle2 size={36} className="mx-auto text-emerald-500" />
              <h4 className="mt-4 font-semibold text-slate-800">
                All caught up!
              </h4>
              <p className="mt-2 text-sm text-slate-500">
                There are no pending hospital registrations.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {hospitals.map((hospital) => (
                <article
                  key={hospital.user_id}
                  className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
                      <Building2 size={23} />
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900">
                        {hospital.hospital_name}
                      </h4>
                      <p className="mt-1 break-all text-sm text-slate-500">
                        {hospital.email}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        Registered: {hospital.created_at
                          ? new Date(hospital.created_at).toLocaleString()
                          : 'Date unavailable'}
                      </p>
                      <span className="mt-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                        Pending approval
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => updateApproval(hospital, 'approved')}
                      disabled={processingId !== null}
                      className="flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                    >
                      {processingId === hospital.user_id
                        ? <Loader2 size={16} className="animate-spin" />
                        : <CheckCircle2 size={16} />}
                      Approve
                    </button>

                    <button
                      onClick={() => updateApproval(hospital, 'rejected')}
                      disabled={processingId !== null}
                      className="flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="text-center text-xs text-slate-400">
          CareSync Medical · Platform-level hospital administration
        </p>
      </main>
    </div>
  )
}
