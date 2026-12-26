
import { useEffect, useMemo, useState } from 'react'
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  X,
  Eye,
  Phone,
  CalendarDays,
  User,
  Activity,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { api } from '../services/api'

const initialForm = {
  name: '',
  age: '',
  gender: '',
  contact_number: '',
}

export default function Patients() {
  const [patients, setPatients] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [form, setForm] = useState(initialForm)

  async function loadPatients() {
    setLoading(true)
    setError('')

    try {
      const data = await api.get('/api/patients/')
      setPatients(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load patients.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPatients()
  }, [])

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return patients

    return patients.filter((patient) =>
      [
        patient.name,
        patient.id,
        patient.contact_number,
        patient.gender,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    )
  }, [patients, search])

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    const payload = {
      name: form.name.trim(),
      age: form.age === '' ? null : Number(form.age),
      gender: form.gender || null,
      contact_number: form.contact_number.trim() || null,
    }

    if (payload.age !== null && (!Number.isInteger(payload.age) || payload.age < 0 || payload.age > 120)) {
      setError('Enter a valid age between 0 and 120.')
      setSaving(false)
      return
    }

    try {
      const created = await api.post('/api/patients/', payload)

      setPatients((current) => [created, ...current])
      setForm(initialForm)
      setShowForm(false)
      setSuccess('Patient registered successfully.')
    } catch (err) {
      setError(err.message || 'Patient registration failed.')
    } finally {
      setSaving(false)
    }
  }

  async function viewPatient(patientId) {
    setError('')

    try {
      const patient = await api.get(`/api/patients/${patientId}`)
      setSelectedPatient(patient)
    } catch (err) {
      setError(err.message || 'Unable to load patient details.')
    }
  }

  return (
    <div className="space-y-6">

      {/* Notifications */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={18} />
          {error}
          <button onClick={() => setError('')} className="ml-auto">
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {success}
          <button onClick={() => setSuccess('')} className="ml-auto">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Patient Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Register patients and manage their care journeys.
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true)
            setError('')
            setSuccess('')
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-600/15 transition hover:bg-teal-700"
        >
          <UserPlus size={17} />
          Register Patient
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Total Patients</span>
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Users size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {loading ? '—' : patients.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">Registered records</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Male Patients</span>
            <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
              <User size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {loading ? '—' : patients.filter((p) => p.gender?.toLowerCase() === 'male').length}
          </p>
          <p className="mt-1 text-xs text-slate-400">Based on recorded gender</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Female Patients</span>
            <div className="rounded-xl bg-pink-50 p-2.5 text-pink-600">
              <Activity size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {loading ? '—' : patients.filter((p) => p.gender?.toLowerCase() === 'female').length}
          </p>
          <p className="mt-1 text-xs text-slate-400">Based on recorded gender</p>
        </div>
      </div>

      {/* Patient table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-800">Patient Directory</h3>
            <p className="mt-1 text-xs text-slate-400">
              Search and view registered patients.
            </p>
          </div>

          <div className="flex gap-2">
            <div className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
              <Search size={16} className="shrink-0 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patients..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 sm:w-48"
              />
            </div>

            <button
              onClick={loadPatients}
              disabled={loading}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
              title="Refresh patients"
            >
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Patient ID</th>
                <th className="px-6 py-4">Age / Gender</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-14 text-center text-sm text-slate-400">
                    Loading patients...
                  </td>
                </tr>
              ) : filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-14 text-center">
                    <Users size={30} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-600">
                      No patients found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Register a patient or change your search.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredPatients.map((patient) => (
                  <tr key={patient.id} className="transition hover:bg-slate-50/80">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-sm font-bold text-teal-700">
                          {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                        </div>
                        <span className="text-sm font-semibold text-slate-800">
                          {patient.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {patient.id?.slice(0, 8)}...
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {patient.age ?? '—'} / {patient.gender || '—'}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {patient.contact_number || 'Not provided'}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">
                        {patient.status || 'Registered'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => viewPatient(patient.id)}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-400">
          Showing {filteredPatients.length} of {patients.length} patients
        </div>
      </div>

      {/* Registration modal */}
      {showForm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Register New Patient
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Enter the patient's basic information.
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Full Name *
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter patient's full name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Age
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    placeholder="Age"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Gender
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Contact Number
                </label>
                <input
                  type="tel"
                  value={form.contact_number}
                  onChange={(e) => setForm({ ...form, contact_number: e.target.value })}
                  placeholder="Enter contact number"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
                />
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-700">
                Only basic patient details are collected here. Clinical
                information must be handled through the appropriate care workflow.
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  {saving ? 'Registering...' : 'Register Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Patient details modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h3 className="font-bold text-slate-900">Patient Profile</h3>
              <button
                onClick={() => setSelectedPatient(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-xl font-bold text-teal-700">
                  {selectedPatient.name?.charAt(0)?.toUpperCase() || 'P'}
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">
                    {selectedPatient.name}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Registered patient
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  ['Patient ID', selectedPatient.id],
                  ['Age', selectedPatient.age ?? 'Not provided'],
                  ['Gender', selectedPatient.gender || 'Not provided'],
                  ['Contact', selectedPatient.contact_number || 'Not provided'],
                  ['Status', selectedPatient.status || 'Registered'],
                  [
                    'Registered on',
                    selectedPatient.created_at
                      ? new Date(selectedPatient.created_at).toLocaleDateString()
                      : 'Not available',
                  ],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3 last:border-0">
                    <span className="text-xs text-slate-400">{label}</span>
                    <span className="max-w-[65%] break-all text-right text-xs font-semibold text-slate-700">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setSelectedPatient(null)}
                className="mt-6 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
