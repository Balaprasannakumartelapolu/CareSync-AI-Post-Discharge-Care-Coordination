
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  HeartPulse,
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Pill,
  FlaskConical,
  Bell,
  UserRound,
  LogOut,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Menu,
  X,
  Activity,
  Hospital,
} from 'lucide-react'
import { api } from '../services/api'

const navigation = [
  { label: 'My Dashboard', icon: LayoutDashboard },
  { label: 'My Care Plan', icon: ClipboardList },
  { label: 'Appointments', icon: CalendarDays },
  { label: 'Medications', icon: Pill },
  { label: 'Diagnostics', icon: FlaskConical },
  { label: 'Reminders', icon: Bell },
  { label: 'My Profile', icon: UserRound },
]

function getArray(data, keys = []) {
  if (Array.isArray(data)) return data

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key]
  }

  return []
}

function formatDate(value) {
  if (!value) return 'Not scheduled'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function Status({ value }) {
  const status = String(value || 'Pending').toLowerCase()

  const completed = ['completed', 'approved', 'done'].includes(status)
  const pending = ['pending', 'scheduled', 'in_progress'].includes(status)

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
      completed
        ? 'bg-emerald-50 text-emerald-700'
        : pending
          ? 'bg-amber-50 text-amber-700'
          : 'bg-slate-100 text-slate-600'
    }`}>
      {value || 'Pending'}
    </span>
  )
}

function EmptyState({ message }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <ClipboardList size={30} className="mx-auto text-slate-300" />
      <p className="mt-3 text-sm font-semibold text-slate-600">
        Nothing to display yet
      </p>
      <p className="mt-1 text-xs text-slate-400">{message}</p>
    </div>
  )
}

function Metric({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  )
}

export default function PatientPortal({ user, onLogout }) {
  const [activePage, setActivePage] = useState('My Dashboard')
  const [tasks, setTasks] = useState([])
  const [diagnostics, setDiagnostics] = useState([])
  const [reminders, setReminders] = useState([])
  const [escalations, setEscalations] = useState([])
  const [patient, setPatient] = useState(null)

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const patientId = user?.patient_id

  const loadPatientData = useCallback(async (isRefresh = false) => {
    if (!patientId) {
      setError('Your account is not linked to a patient record. Contact your hospital.')
      setLoading(false)
      return
    }

    if (isRefresh) setRefreshing(true)
    else setLoading(true)

    setError('')

    const results = await Promise.allSettled([
      api.get(`/api/patients/${patientId}`),
      api.get(`/api/tasks/${patientId}`),
      api.get(`/api/diagnostics/${patientId}`),
      api.get(`/api/reminders/${patientId}`),
    ])

    const [patientResult, taskResult, diagnosticResult, reminderResult] = results

    if (patientResult.status === 'fulfilled') {
      setPatient(patientResult.value)
    }

    if (taskResult.status === 'fulfilled') {
      setTasks(getArray(taskResult.value, ['tasks', 'care_tasks']))
    }

    if (diagnosticResult.status === 'fulfilled') {
      setDiagnostics(
        getArray(diagnosticResult.value, ['pending_tests', 'diagnostics'])
      )
    }

    if (reminderResult.status === 'fulfilled') {
      setReminders(getArray(reminderResult.value, ['reminders']))
      setEscalations(getArray(reminderResult.value, ['escalations']))
    }

    const failures = results.filter((result) => result.status === 'rejected')

    if (failures.length === results.length) {
      setError('Unable to load your patient information. Please try again.')
    } else if (failures.length > 0) {
      setError('Some information could not be loaded. Try refreshing.')
    }

    setLoading(false)
    setRefreshing(false)
  }, [patientId])

  useEffect(() => {
    loadPatientData()
  }, [loadPatientData])

  const completedTasks = tasks.filter(
    (task) => String(task.status).toLowerCase() === 'completed'
  )

  const pendingTasks = tasks.filter(
    (task) => String(task.status).toLowerCase() !== 'completed'
  )

  const pageTasks = useMemo(() => {
    if (activePage === 'Appointments') {
      return tasks.filter((task) =>
        `${task.task_type || ''} ${task.title || ''} ${task.task_title || ''}`
          .toLowerCase().includes('appointment')
      )
    }

    if (activePage === 'Medications') {
      return tasks.filter((task) =>
        `${task.task_type || ''} ${task.title || ''} ${task.task_title || ''}`
          .toLowerCase().includes('medication')
      )
    }

    return tasks
  }, [tasks, activePage])

  const displayName = patient?.name || user?.patient_name || 'Patient'

  const renderTaskList = (items, emptyMessage) => {
    if (items.length === 0) return <EmptyState message={emptyMessage} />

    return (
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={item.id || item.task_id || index}
            className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold text-slate-800">
                {item.title || item.task_title || item.test_name || item.name || 'Care task'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {item.description || item.message || item.notes || 'Follow your hospital-provided care instructions.'}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Due: {formatDate(item.due_date)}
              </p>
            </div>
            <Status value={item.status} />
          </div>
        ))}
      </div>
    )
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className="rounded-2xl bg-white p-12 text-center">
          <RefreshCw className="mx-auto animate-spin text-teal-700" size={28} />
          <p className="mt-3 text-sm text-slate-500">
            Loading your care information...
          </p>
        </div>
      )
    }

    if (activePage === 'My Dashboard') {
      return (
        <div className="space-y-6">
          <div className="rounded-2xl bg-gradient-to-r from-[#102b43] to-teal-800 p-7 text-white">
            <p className="text-sm text-teal-200">PATIENT PORTAL</p>
            <h2 className="mt-2 text-2xl font-bold">
              Welcome back, {displayName}
            </h2>
            <p className="mt-2 text-sm text-slate-200">
              Keep track of your post-discharge care journey.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric
              label="Total Care Tasks"
              value={tasks.length}
              icon={ClipboardList}
              color="bg-blue-50 text-blue-700"
            />
            <Metric
              label="Completed"
              value={completedTasks.length}
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-700"
            />
            <Metric
              label="Pending"
              value={pendingTasks.length}
              icon={Clock}
              color="bg-amber-50 text-amber-700"
            />
            <Metric
              label="Diagnostics"
              value={diagnostics.length}
              icon={FlaskConical}
              color="bg-violet-50 text-violet-700"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900">Recent Care Tasks</h3>
              <p className="mt-1 text-xs text-slate-400">
                Tasks associated with your care record.
              </p>
              <div className="mt-5">
                {renderTaskList(
                  tasks.slice(0, 4),
                  'Your hospital has not added care tasks yet.'
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900">Upcoming Reminders</h3>
              <p className="mt-1 text-xs text-slate-400">
                Your registered care reminders.
              </p>
              <div className="mt-5">
                {renderTaskList(
                  reminders.slice(0, 4),
                  'No reminders are currently available.'
                )}
              </div>
            </section>
          </div>
        </div>
      )
    }

    if (activePage === 'My Care Plan') {
      return (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">My Care Plan</h2>
            <p className="mt-1 text-sm text-slate-500">
              Review the care tasks recorded for your discharge journey.
            </p>
          </div>
          {renderTaskList(tasks, 'Your care team has not added a care plan yet.')}
        </section>
      )
    }

    if (activePage === 'Appointments') {
      return (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">My Appointments</h2>
          {renderTaskList(
            pageTasks,
            'No appointment tasks are currently available in your care record.'
          )}
        </section>
      )
    }

    if (activePage === 'Medications') {
      return (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">My Medications</h2>
          {renderTaskList(
            pageTasks,
            'No medication tasks are currently available in your care record.'
          )}
        </section>
      )
    }

    if (activePage === 'Diagnostics') {
      return (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">My Diagnostics</h2>
          {renderTaskList(
            diagnostics,
            'No diagnostic tests are currently recorded.'
          )}
        </section>
      )
    }

    if (activePage === 'Reminders') {
      return (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">My Reminders</h2>
          {renderTaskList(
            reminders,
            'You have no reminders at the moment.'
          )}

          {escalations.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h3 className="font-bold text-amber-900">Care Follow-up Alerts</h3>
              <div className="mt-4">
                {renderTaskList(escalations, 'No alerts')}
              </div>
            </div>
          )}
        </section>
      )
    }

    if (activePage === 'My Profile') {
      return (
        <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <UserRound size={27} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{displayName}</h2>
              <p className="text-sm text-slate-500">Patient profile</p>
            </div>
          </div>

          <div className="mt-7 space-y-4">
            {[
              ['Full name', displayName],
              ['Email', user?.email || 'Not available'],
              ['Contact number', patient?.contact_number || 'Not available'],
              ['Age', patient?.age ?? 'Not available'],
              ['Gender', patient?.gender || 'Not available'],
              ['Hospital', patient?.hospital_name || user?.hospital_name || 'Not available'],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-slate-100 pb-3"
              >
                <span className="text-sm text-slate-500">{label}</span>
                <span className="break-all text-right text-sm font-semibold text-slate-800">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    return null
  }

  return (
    <div className="min-h-screen bg-[#f5f8fb] text-slate-800">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex h-[82px] items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
              <HeartPulse size={23} />
            </div>
            <div>
              <h1 className="font-bold text-slate-900">CareSync</h1>
              <p className="text-[10px] tracking-widest text-slate-400">PATIENT PORTAL</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-400 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold tracking-widest text-slate-400">
            MY HEALTH
          </p>

          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => {
                setActivePage(label)
                setSidebarOpen(false)
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                activePage === label
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 rounded-xl bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <Hospital size={15} className="text-teal-700" />
              <span className="text-xs font-semibold text-slate-700">
                {patient?.hospital_name || user?.hospital_name || 'CareSync Medical'}
              </span>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-[260px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={21} />
            </button>
            <div>
              <p className="text-[11px] text-slate-400">CareSync Medical / Patient</p>
              <h2 className="font-bold text-slate-900">{activePage}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => loadPatientData(true)}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-sm font-bold text-teal-800">
              {displayName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="space-y-6 px-4 py-7 sm:px-7 lg:px-9">
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {renderContent()}

          <p className="border-t border-slate-200 pt-5 text-center text-xs leading-5 text-slate-400">
            CareSync Medical provides care coordination information. Follow
            instructions from your healthcare team for medical decisions.
          </p>
        </section>
      </main>
    </div>
  )
}
