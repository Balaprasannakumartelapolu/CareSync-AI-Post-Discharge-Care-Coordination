
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  HeartPulse,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Workflow,
  Zap,
  ClipboardList,
  CircleDot,
  TrendingUp,
  UserRound,
  FileText,
  ShieldAlert,
} from 'lucide-react'
import { api } from '../services/api'

const getArray = (data, keys = []) => {
  if (Array.isArray(data)) return data
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key]
  }
  return []
}

const patientName = (patient) =>
  patient?.name ||
  patient?.full_name ||
  patient?.patient_name ||
  'Unnamed patient'

const formatDate = (value) => {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const formatTime = (value) => {
  if (!value) return 'Time unavailable'

  const date = new Date(`2000-01-01T${value}`)
  if (!Number.isNaN(date.getTime()) && String(value).includes(':')) {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  return String(value)
}

const formatDateTime = (value) => {
  if (!value) return 'Recently'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recently'

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

const formatStatus = (status) =>
  (status || 'unknown')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())

const getStatusStyle = (status) => {
  const value = (status || '').toLowerCase()

  if (
    value.includes('complete') ||
    value === 'confirmed' ||
    value === 'approved' ||
    value === 'success'
  ) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }

  if (value.includes('fail') || value.includes('reject') || value === 'error') {
    return 'border-rose-200 bg-rose-50 text-rose-700'
  }

  if (value.includes('awaiting') || value.includes('pending')) {
    return 'border-amber-200 bg-amber-50 text-amber-700'
  }

  return 'border-slate-200 bg-slate-100 text-slate-600'
}

const getInitials = (name) =>
  (name || 'P')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  accent,
  index,
}) {
  const colors = {
    teal: 'bg-teal-50 text-teal-700 ring-teal-100',
    blue: 'bg-blue-50 text-blue-700 ring-blue-100',
    violet: 'bg-violet-50 text-violet-700 ring-violet-100',
    amber: 'bg-amber-50 text-amber-700 ring-amber-100',
  }

  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl hover:shadow-slate-900/[0.05]"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div
        className={`absolute inset-x-0 top-0 h-[3px] ${accent}`}
      />

      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-[32px] font-bold leading-none tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-3 text-[11px] text-slate-400">{subtitle}</p>
        </div>

        <div className={`rounded-2xl p-3 ring-1 ${colors[color]}`}>
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  )
}

function SectionHeading({ eyebrow, title, description, icon: Icon, action }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-teal-700 shadow-sm">
            <Icon size={18} />
          </div>
        )}
        <div>
          {eyebrow && (
            <p className="text-[9px] font-bold uppercase tracking-[1.6px] text-teal-700">
              {eyebrow}
            </p>
          )}
          <h2 className="mt-0.5 text-[15px] font-bold tracking-tight text-slate-900">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-[11px] text-slate-400">{description}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  )
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
      <div className="mb-3 rounded-2xl bg-slate-100 p-4 text-slate-400">
        <Icon size={24} strokeWidth={1.6} />
      </div>
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
        {description}
      </p>
    </div>
  )
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(status)}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {formatStatus(status)}
    </span>
  )
}

export default function Dashboard() {
  const [patients, setPatients] = useState([])
  const [workflows, setWorkflows] = useState([])
  const [appointments, setAppointments] = useState([])
  const [activities, setActivities] = useState([])

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)

    setError('')

    try {
      const results = await Promise.allSettled([
        api.get('/api/patients/'),
        api.get('/api/workflows/'),
        api.get('/api/appointments/history'),
        api.get('/api/agent-activity/'),
      ])

      const [patientResult, workflowResult, appointmentResult, activityResult] =
        results

      const failedRequests = []

      if (patientResult.status === 'fulfilled') {
        setPatients(getArray(patientResult.value, ['patients']))
      } else {
        failedRequests.push('Patients')
      }

      if (workflowResult.status === 'fulfilled') {
        setWorkflows(getArray(workflowResult.value, ['workflows']))
      } else {
        failedRequests.push('Workflows')
      }

      if (appointmentResult.status === 'fulfilled') {
        setAppointments(
          getArray(appointmentResult.value, ['appointments', 'history'])
        )
      } else {
        failedRequests.push('Appointments')
      }

      if (activityResult.status === 'fulfilled') {
        setActivities(
          getArray(activityResult.value, ['activities', 'logs', 'agent_activity'])
        )
      } else {
        failedRequests.push('Agent activity')
      }

      if (failedRequests.length) {
        setError(`Unable to load: ${failedRequests.join(', ')}.`)
      }

      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message || 'Unable to load dashboard information.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const patientLookup = useMemo(() => {
    const lookup = new Map()

    patients.forEach((patient) => {
      const id = patient.id || patient.patient_id
      if (id) lookup.set(String(id), patientName(patient))
    })

    return lookup
  }, [patients])

  const metrics = useMemo(() => {
    const pendingWorkflows = workflows.filter((item) => {
      const status = (item.status || '').toLowerCase()
      return (
        status.includes('awaiting') ||
        status.includes('pending') ||
        status === 'approved_pending_execution'
      )
    }).length

    const confirmedAppointments = appointments.filter((item) =>
      ['confirmed', 'booked'].includes((item.status || '').toLowerCase())
    ).length

    const successfulActivities = activities.filter((item) =>
      ['completed', 'success', 'successful'].includes(
        (item.status || '').toLowerCase()
      )
    ).length

    const failedActivities = activities.filter((item) =>
      ['failed', 'error'].includes((item.status || '').toLowerCase())
    ).length

    return {
      patients: patients.length,
      workflows: workflows.length,
      pendingWorkflows,
      appointments: confirmedAppointments,
      activities: activities.length,
      successfulActivities,
      failedActivities,
    }
  }, [patients, workflows, appointments, activities])

  const recentActivities = useMemo(
    () =>
      [...activities]
        .sort(
          (a, b) =>
            new Date(b.created_at || b.timestamp || 0) -
            new Date(a.created_at || a.timestamp || 0)
        )
        .slice(0, 7),
    [activities]
  )

  const recentWorkflows = useMemo(
    () =>
      [...workflows]
        .sort(
          (a, b) =>
            new Date(b.updated_at || b.created_at || 0) -
            new Date(a.updated_at || a.created_at || 0)
        )
        .slice(0, 5),
    [workflows]
  )

  const recentAppointments = useMemo(
    () =>
      [...appointments]
        .sort(
          (a, b) =>
            new Date(b.created_at || b.appointment_date || 0) -
            new Date(a.created_at || a.appointment_date || 0)
        )
        .slice(0, 5)
        .map((appointment) => {
          const patientId =
            appointment.patient_id ||
            appointment.patient?.id ||
            appointment.patient?.patient_id

          const patient =
            appointment.patient_name ||
            appointment.patient?.name ||
            appointment.name ||
            patientLookup.get(String(patientId)) ||
            'Patient record unavailable'

          const dateValue =
            appointment.appointment_date ||
            appointment.scheduled_date ||
            appointment.date ||
            appointment.appointment_datetime ||
            appointment.starts_at ||
            null

          const timeValue =
            appointment.appointment_time ||
            appointment.scheduled_time ||
            appointment.time ||
            null

          return {
            ...appointment,
            displayPatient: patient,
            displayDate: dateValue,
            displayTime: timeValue,
          }
        }),
    [appointments, patientLookup]
  )

  const activitySuccessRate = metrics.activities
    ? Math.round((metrics.successfulActivities / metrics.activities) * 100)
    : 0

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-slate-50">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-teal-100 border-t-teal-600" />
          <HeartPulse size={25} className="text-teal-700" />
        </div>
        <p className="mt-5 text-sm font-semibold text-slate-700">
          Preparing your care operations dashboard
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Connecting patient and workflow information...
        </p>
      </div>
    )
  }

  return (
    <main className="min-h-screen space-y-7 bg-[#f5f8fb] pb-10 text-slate-800">

      {/* Page header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[1.8px] text-teal-700">
              Care operations / Overview
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-[30px]">
            Good day, Care Team
          </h1>

          <p className="mt-1.5 text-sm text-slate-500">
            Monitor your post-discharge care operations from one workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 sm:block">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
              Last synchronized
            </p>
            <p className="mt-0.5 text-xs font-semibold text-slate-700">
              {lastUpdated ? formatDateTime(lastUpdated) : 'Not available'}
            </p>
          </div>

          <button
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl bg-[#087e78] px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-[#066c68] disabled:opacity-50"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh data'}
          </button>
        </div>
      </header>

      {/* Error notification */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Some information could not be loaded</p>
            <p className="mt-1 text-xs">{error}</p>
          </div>
        </div>
      )}

      {/* Hero section */}
      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#103c49] shadow-xl shadow-slate-900/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-r from-[#102f43] via-[#11545a] to-[#087f78]" />
        <div className="absolute -right-20 -top-36 h-[420px] w-[420px] rounded-full border-[65px] border-white/[0.035]" />
        <div className="absolute -bottom-44 right-[24%] h-[390px] w-[390px] rounded-full bg-teal-300/[0.08] blur-3xl" />
        <div className="absolute right-[12%] top-0 h-full w-px bg-white/[0.06]" />

        <div className="relative grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.4fr_0.6fr] lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-100/20 bg-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[1.5px] text-teal-100">
              <Sparkles size={12} />
              Intelligent post-discharge coordination
            </div>

            <h2 className="mt-5 text-3xl font-bold leading-[1.16] tracking-tight text-white sm:text-[42px]">
              Connected care.
              <br />
              <span className="text-teal-200">Better transitions.</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-teal-50/75">
              CareSync coordinates follow-ups, medication access, diagnostic
              tracking and reminders through AI-assisted workflows, with
              human review at critical decision points.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.08] px-3 py-2 text-[10px] font-semibold text-white/90">
                <ShieldCheck size={14} className="text-teal-200" />
                Human oversight
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.08] px-3 py-2 text-[10px] font-semibold text-white/90">
                <Bot size={14} className="text-teal-200" />
                Multi-agent coordination
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.08] px-3 py-2 text-[10px] font-semibold text-white/90">
                <Activity size={14} className="text-teal-200" />
                Workflow monitoring
              </div>
            </div>
          </div>

          <div className="hidden items-center justify-center lg:flex">
            <div className="relative flex h-64 w-64 items-center justify-center">

              {/* Stationary outer circular rings */}
              <div className="absolute inset-1 rounded-full border border-white/20" />
              <div className="absolute inset-7 rounded-full border border-dashed border-teal-100/30" />
              <div className="absolute inset-14 rounded-full border border-white/10" />

              {/* Stationary central heart logo */}
              <div className="relative z-20 flex h-28 w-28 items-center justify-center rounded-[32px] border border-white/50 bg-white shadow-2xl shadow-black/25 transition-transform duration-500 hover:scale-110">
                <HeartPulse
                  size={58}
                  strokeWidth={1.45}
                  className="text-teal-700"
                />
              </div>

              {/* Icons orbit around the fixed circles and heart.
                  The inner counter-rotation keeps each icon upright. */}
              <div className="absolute inset-0 z-10 animate-[spin_12s_linear_infinite]">
                <div className="absolute left-1/2 top-0 -translate-x-1/2 animate-[spin_12s_linear_infinite_reverse] rounded-2xl border border-white/15 bg-[#155a61] p-3 shadow-lg">
                  <Bot size={20} className="text-teal-100" />
                </div>

                <div className="absolute bottom-[13%] left-[4%] animate-[spin_12s_linear_infinite_reverse] rounded-2xl border border-white/15 bg-[#155a61] p-3 shadow-lg">
                  <ShieldCheck size={20} className="text-teal-100" />
                </div>

                <div className="absolute bottom-[13%] right-[4%] animate-[spin_12s_linear_infinite_reverse] rounded-xl border border-white/15 bg-[#155a61] p-2.5 shadow-lg">
                  <Activity size={17} className="text-teal-100" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-black/[0.08] px-6 py-3 sm:px-9">
          <p className="text-[10px] text-teal-50/70">
            AI-assisted coordination · Human-reviewed care decisions
          </p>
          <div className="flex items-center gap-2 text-[10px] font-semibold text-teal-100">
            <ShieldCheck size={13} />
            Safety-first workflow design
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section>
        <SectionHeading
          eyebrow="Live application data"
          title="Operational snapshot"
          description="A quick view of the current records in your CareSync system."
          icon={TrendingUp}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Registered patients"
            value={metrics.patients}
            subtitle="Patient records in the system"
            icon={Users}
            color="teal"
            accent="bg-teal-500"
            index={0}
          />
          <MetricCard
            title="Care workflows"
            value={metrics.workflows}
            subtitle={`${metrics.pendingWorkflows} currently need attention`}
            icon={Workflow}
            color="blue"
            accent="bg-blue-500"
            index={1}
          />
          <MetricCard
            title="Confirmed appointments"
            value={metrics.appointments}
            subtitle="Recorded booking confirmations"
            icon={CalendarDays}
            color="violet"
            accent="bg-violet-500"
            index={2}
          />
          <MetricCard
            title="Agent activities"
            value={metrics.activities}
            subtitle={`${metrics.failedActivities} recorded failures`}
            icon={Zap}
            color="amber"
            accent="bg-amber-500"
            index={3}
          />
        </div>
      </section>

      {/* Main monitoring grid */}
      <section className="grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">

        {/* Agent activity */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <SectionHeading
              eyebrow="AI orchestration"
              title="Recent agent activity"
              description="Latest operations recorded by the agents."
              icon={Bot}
            />
            <div className="mb-5 rounded-lg bg-teal-50 px-2.5 py-1.5 text-[10px] font-bold text-teal-700">
              {metrics.activities} total
            </div>
          </div>

          {recentActivities.length === 0 ? (
            <EmptyState
              icon={Bot}
              title="No agent activity yet"
              description="Agent operations will be listed here when recorded."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivities.map((item, index) => (
                <div
                  key={item.id || `${item.agent_name}-${index}`}
                  className="group flex items-start gap-3 px-5 py-4 transition hover:bg-slate-50/80"
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-100 bg-teal-50 text-teal-700 transition group-hover:bg-teal-100">
                    <Bot size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold text-slate-800">
                        {item.agent_name || 'Care coordination agent'}
                      </p>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-slate-500">
                      {item.action || item.details || 'Agent operation recorded'}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400">
                      <Clock3 size={11} />
                      {formatDateTime(item.created_at || item.timestamp)}
                    </div>
                  </div>

                  <ChevronRight
                    size={15}
                    className="mt-2 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Workflow status */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <SectionHeading
              eyebrow="Care coordination"
              title="Workflow monitor"
              description="Recently updated patient workflows."
              icon={Workflow}
            />
          </div>

          {recentWorkflows.length === 0 ? (
            <EmptyState
              icon={Workflow}
              title="No workflows available"
              description="Create a discharge analysis to begin coordinating care."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentWorkflows.map((workflow, index) => {
                const name =
                  workflow.patient_name ||
                  patientLookup.get(
                    String(workflow.patient_id || '')
                  ) ||
                  'Patient workflow'

                return (
                  <div
                    key={workflow.workflow_id || workflow.id || index}
                    className="px-5 py-4 transition hover:bg-slate-50/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                          {getInitials(name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-800">
                            {name}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            Patient care workflow
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={workflow.status} />
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <p className="truncate text-[9px] text-slate-400">
                        ID: {workflow.workflow_id || workflow.id || 'Unavailable'}
                      </p>
                      <p className="shrink-0 text-[9px] text-slate-400">
                        {formatDateTime(workflow.updated_at || workflow.created_at)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Appointment records */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <SectionHeading
            eyebrow="Scheduling coordination"
            title="Recent appointment records"
            description="Appointment details retrieved from the appointment history API."
            icon={CalendarDays}
          />
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-violet-100 bg-violet-50 px-3 py-2 text-[10px] font-semibold text-violet-700">
            <Calendar size={13} />
            {metrics.appointments} confirmed
          </div>
        </div>

        {recentAppointments.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No appointment records"
            description="Confirmed and recorded appointments will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50/80">
                <tr className="text-[9px] font-bold uppercase tracking-[1.2px] text-slate-400">
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Specialty</th>
                  <th className="px-5 py-3.5">Appointment date</th>
                  <th className="px-5 py-3.5">Time</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentAppointments.map((item, index) => (
                  <tr
                    key={item.id || item.request_id || index}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[10px] font-bold text-teal-700">
                          {getInitials(item.displayPatient)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">
                            {item.displayPatient}
                          </p>
                          <p className="mt-0.5 text-[9px] text-slate-400">
                            {item.patient_id || 'Patient ID unavailable'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-xs font-medium capitalize text-slate-600">
                        <Stethoscope size={14} className="text-slate-400" />
                        {item.specialty || 'Not specified'}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-xs font-medium text-slate-600">
                      {item.displayDate
                        ? formatDate(item.displayDate)
                        : 'Date unavailable'}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-600">
                      {item.displayTime
                        ? formatTime(item.displayTime)
                        : 'Time unavailable'}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-[10px] text-slate-400">
          <ShieldCheck size={13} className="text-teal-600" />
          Appointment availability and bookings in this demo are simulated.
        </div>
      </section>

      {/* Agent performance */}
      <section>
        <SectionHeading
          eyebrow="Execution monitoring"
          title="Agent performance"
          description="Recorded agent operation outcomes. These do not represent completed patient care tasks."
          icon={Activity}
        />

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                  <CheckCircle2 size={19} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">
                    Successful agent operations
                  </h3>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Activities recorded with a successful status
                  </p>
                </div>
              </div>
              <span className="text-2xl font-bold text-emerald-700">
                {metrics.successfulActivities}
              </span>
            </div>

            <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                style={{ width: `${activitySuccessRate}%` }}
              />
            </div>

            <div className="mt-2 flex justify-between text-[10px] text-slate-400">
              <span>{activitySuccessRate}% of recorded activities</span>
              <span>{metrics.activities} total activities</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-rose-50 p-2.5 text-rose-700">
                <ShieldAlert size={19} />
              </div>
              <span className="text-2xl font-bold text-slate-900">
                {metrics.failedActivities}
              </span>
            </div>
            <h3 className="mt-4 text-xs font-bold text-slate-800">
              Failed agent operations
            </h3>
            <p className="mt-1 text-[10px] leading-5 text-slate-400">
              Recorded failures and errors requiring investigation.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-[10px] text-slate-400 sm:flex-row">
        <div className="flex items-center gap-2">
          <HeartPulse size={14} className="text-teal-700" />
          <span className="font-semibold text-slate-600">
            CareSync Medical
          </span>
          <span>·</span>
          <span>Post-discharge care coordination</span>
        </div>
        <p>
          Data is retrieved from the connected application services.
        </p>
      </footer>
    </main>
  )
}
