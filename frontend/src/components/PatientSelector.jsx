import { useMemo, useState } from 'react'
import { Search, UserRound, X, ChevronDown } from 'lucide-react'

const patientName = (patient) =>
  patient?.full_name ||
  patient?.name ||
  patient?.patient_name ||
  [patient?.first_name, patient?.last_name].filter(Boolean).join(' ') ||
  'Unnamed Patient'

export default function PatientSelector({
  patients = [],
  value = '',
  onChange,
  disabled = false,
  required = false,
  label = 'Select Patient',
  placeholder = 'Search by patient name, ID or phone...',
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [department, setDepartment] = useState('all')

  const departments = useMemo(
    () => [...new Set(patients.map((p) => p.department_name || p.department).filter(Boolean))].sort(),
    [patients]
  )

  const selectedPatient = patients.find((p) => String(p.id) === String(value))

  const filteredPatients = useMemo(() => {
    const q = query.trim().toLowerCase()
    return patients
      .filter((p) => department === 'all' || (p.department_name || p.department) === department)
      .filter((p) => {
        if (!q) return true
        return [
          patientName(p),
          p.id,
          p.contact_number,
          p.phone,
          p.department_name,
          p.department,
        ].filter(Boolean).join(' ').toLowerCase().includes(q)
      })
      .slice(0, 8)
  }, [patients, query, department])

  const choosePatient = (patient) => {
    onChange?.(String(patient.id))
    setQuery('')
    setOpen(false)
  }

  return (
    <div className={`relative space-y-1.5 ${open ? "z-40" : ""}`}>
      {label && <label className="block text-xs font-semibold text-slate-600">{label}</label>}

      {selectedPatient && !open ? (
        <div className="flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sm font-semibold text-sky-700">
            {patientName(selectedPatient).split(' ').map((v) => v[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          <button type="button" onClick={() => setOpen(true)} disabled={disabled} className="min-w-0 flex-1 text-left">
            <span className="block truncate text-sm font-semibold text-slate-800">{patientName(selectedPatient)}</span>
            <span className="block truncate text-xs text-slate-500">
              ID: {selectedPatient.id}
              {(selectedPatient.department_name || selectedPatient.department) ? ` · ${selectedPatient.department_name || selectedPatient.department}` : ''}
            </span>
          </button>
          <button type="button" onClick={() => { onChange?.(''); setQuery(''); setOpen(true) }} disabled={disabled} aria-label="Change patient" className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-sky-700">
            <ChevronDown size={16} />
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
            onFocus={() => setOpen(true)}
            disabled={disabled}
            required={required && !value}
            placeholder={placeholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-10 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:bg-slate-50"
          />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"><X size={15} /></button>}
        </div>
      )}

      {open && !disabled && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2">
            <span className="text-xs font-medium text-slate-500">
              {query ? 'Search results' : 'Recent / available patients'}
            </span>
            {departments.length > 0 && (
              <select value={department} onChange={(e) => setDepartment(e.target.value)} className="max-w-[55%] rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 outline-none focus:border-sky-500">
                <option value="all">All departments</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            )}
          </div>
          <div className="max-h-64 overflow-y-auto p-1">
            {filteredPatients.length ? filteredPatients.map((patient) => (
              <button key={patient.id} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => choosePatient(patient)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-sky-50">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500"><UserRound size={15} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-800">{patientName(patient)}</span>
                  <span className="block truncate text-xs text-slate-500">ID: {patient.id}{(patient.department_name || patient.department) ? ` · ${patient.department_name || patient.department}` : ''}</span>
                </span>
                <span className="text-[11px] text-slate-400">{patient.status || ''}</span>
              </button>
            )) : <p className="px-3 py-6 text-center text-xs text-slate-500">No matching patients found.</p>}
          </div>
          <div className="border-t border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
            Showing up to 8 matches · Search by name, ID or phone
          </div>
        </div>
      )}
    </div>
  )
}
