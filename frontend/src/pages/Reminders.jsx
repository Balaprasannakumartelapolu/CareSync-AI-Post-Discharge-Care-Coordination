
import { useEffect, useMemo, useState } from 'react'
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  ClipboardList,
  Check,
} from 'lucide-react'
import { api } from '../services/api'
import PatientSelector from '../components/PatientSelector'

const getPatientName = (patient) =>
  patient?.full_name ||
  patient?.name ||
  patient?.patient_name ||
  patient?.first_name ||
  'Unnamed Patient'

const formatDate = (value) => {
  if (!value) return 'Not specified'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const getLocalDate = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function Reminders() {
  const [patients, setPatients] = useState([])
  const [workflows, setWorkflows] = useState([])
  const [patientId, setPatientId] = useState('')
  const [workflowId, setWorkflowId] = useState('')

  const [taskTitle, setTaskTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [message, setMessage] = useState('')

  const [reminders, setReminders] = useState([])
  const [escalations, setEscalations] = useState([])
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [completingId, setCompletingId] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const selectedPatient = patients.find(
    (patient) => patient.id === patientId
  )

  const patientWorkflows = workflows.filter(
    (workflow) => workflow.patient_id === patientId
  )

  const completedCount = reminders.filter(
    (reminder) => reminder.status === 'completed'
  ).length

  const pendingCount = reminders.filter(
    (reminder) => reminder.status === 'pending'
  ).length

  const filteredReminders = useMemo(() => {
    const query = search.toLowerCase().trim()

    if (!query) return reminders

    return reminders.filter((reminder) =>
      `${reminder.task_title} ${reminder.message} ${reminder.status}`
        .toLowerCase()
        .includes(query)
    )
  }, [reminders, search])

  const loadInitialData = async () => {
    setLoading(true)
    setError('')

    try {
      const [patientData, workflowData] = await Promise.all([
        api.get('/api/patients/'),
        api.get('/api/workflows/'),
      ])

      const patientList = Array.isArray(patientData)
        ? patientData
        : patientData?.patients || []

      const workflowList = Array.isArray(workflowData)
        ? workflowData
        : workflowData?.workflows || []

      setPatients(patientList)
      setWorkflows(workflowList)

      if (patientList.length > 0) {
        setPatientId((current) => current || patientList[0].id)
      }
    } catch (err) {
      setError(err.message || 'Unable to load patient information.')
    } finally {
      setLoading(false)
    }
  }

  const loadReminders = async (id = patientId) => {
    if (!id) {
      setReminders([])
      setEscalations([])
      return
    }

    try {
      const data = await api.get(`/api/reminders/${id}`)
      setReminders(data?.reminders || [])
      setEscalations(data?.escalations || [])
    } catch (err) {
      setError(err.message || 'Unable to load reminders.')
    }
  }

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (patientId) {
      setWorkflowId('')
      loadReminders(patientId)
    } else {
      setReminders([])
      setEscalations([])
    }
  }, [patientId])

  useEffect(() => {
    if (patientWorkflows.length > 0) {
      setWorkflowId(patientWorkflows[0].workflow_id)
    } else {
      setWorkflowId('')
    }
  }, [patientId, workflows])

  const handleCreateReminder = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!patientId || !workflowId) {
      setError('Select a patient and an associated care workflow.')
      return
    }

    if (taskTitle.trim().length < 2 || message.trim().length < 2) {
      setError('Enter a valid reminder title and message.')
      return
    }

    if (!dueDate) {
      setError('Select a due date for the reminder.')
      return
    }

    setCreating(true)

    try {
      await api.post('/api/reminders/', {
        patient_id: patientId,
        workflow_id: workflowId,
        task_title: taskTitle.trim(),
        due_date: dueDate,
        message: message.trim(),
      })

      setSuccess('Reminder created and saved successfully.')
      setTaskTitle('')
      setDueDate('')
      setMessage('')

      await loadReminders(patientId)
    } catch (err) {
      setError(err.message || 'Unable to create reminder.')
    } finally {
      setCreating(false)
    }
  }

  const handleComplete = async (reminderId) => {
    setError('')
    setSuccess('')
    setCompletingId(reminderId)

    try {
      await api.patch(
        `/api/reminders/${reminderId}/complete`,
        {}
      )

      setSuccess('Reminder marked as completed.')
      await loadReminders(patientId)
    } catch (err) {
      setError(err.message || 'Unable to complete reminder.')
    } finally {
      setCompletingId('')
    }
  }

  const handleRefresh = async () => {
    setError('')
    setSuccess('')
    await loadInitialData()
    await loadReminders(patientId)
  }

  return (
    <div className="space-y-6 text-slate-800">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Care Coordination</span>
            <span>/</span>
            <span>Reminders</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Reminders & Escalations
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage patient follow-ups and monitor overdue care tasks.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Reminders"
          value={reminders.length}
          detail="For selected patient"
          icon={Bell}
          color="blue"
        />

        <MetricCard
          label="Pending Reminders"
          value={pendingCount}
          detail="Awaiting completion"
          icon={Clock3}
          color="amber"
        />

        <MetricCard
          label="Overdue Escalations"
          value={escalations.length}
          detail="Require human review"
          icon={AlertTriangle}
          color="red"
        />

        <MetricCard
          label="Completed Reminders"
          value={completedCount}
          detail="Successfully completed"
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Escalations */}
      {escalations.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-red-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-red-100 bg-red-50/70 px-5 py-4">
            <div className="rounded-lg bg-red-100 p-2 text-red-700">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-red-900">
                Overdue Follow-up Escalations
              </h2>
              <p className="text-xs text-red-700">
                These pending reminders have passed their due dates.
              </p>
            </div>
          </div>

          <div className="divide-y divide-red-100">
            {escalations.map((item) => (
              <div
                key={item.reminder_id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.task_title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.message}
                  </p>
                  <p className="mt-1 text-xs text-red-700">
                    Due: {formatDate(item.due_date)}
                  </p>
                </div>

                <span className="w-fit rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                  Human review required
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Create reminder */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <div className="rounded-lg bg-teal-50 p-2 text-sky-700">
            <Plus size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Create Follow-up Reminder
            </h2>
            <p className="text-xs text-slate-500">
              Schedule a reminder for a patient's post-discharge care.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateReminder} className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Select Patient
              </label>

              <PatientSelector
                patients={patients}
                value={patientId}
                onChange={setPatientId}
                disabled={loading}
                required
                label=""
                placeholder="Search patient name, ID or phone..."
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Select Care Workflow
              </label>

              <select
                value={workflowId}
                onChange={(event) => setWorkflowId(event.target.value)}
                disabled={!patientId || patientWorkflows.length === 0}
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              >
                <option value="">Choose a workflow</option>
                {patientWorkflows.map((workflow) => (
                  <option
                    key={workflow.workflow_id}
                    value={workflow.workflow_id}
                  >
                    {workflow.status || 'Care workflow'} — {workflow.workflow_id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Reminder Title
              </label>

              <input
                type="text"
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
                placeholder="e.g. Post-discharge follow-up"
                minLength={2}
                maxLength={200}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Due Date
              </label>

              <input
                type="date"
                value={dueDate}
                min={getLocalDate()}
                onChange={(event) => setDueDate(event.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Reminder Message
              </label>

              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Enter the follow-up details..."
                minLength={2}
                maxLength={500}
                rows={3}
                required
                className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          {selectedPatient && (
            <div className="flex items-center gap-3 rounded-lg border border-sky-100 bg-sky-50/60 p-3">
              <UserRound size={18} className="text-sky-700" />
              <div>
                <p className="text-sm font-medium text-slate-800">
                  {getPatientName(selectedPatient)}
                </p>
                <p className="text-xs text-slate-500">
                  Patient ID: {selectedPatient.id}
                </p>
              </div>
            </div>
          )}

          {patientId && patientWorkflows.length === 0 && (
            <p className="text-xs text-amber-700">
              No care workflow is available for this patient. Create a workflow first.
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating || loading || !workflowId}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} />
              {creating ? 'Creating...' : 'Create Reminder'}
            </button>
          </div>
        </form>
      </section>

      {/* Reminder history */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Reminder History
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Monitor and complete patient follow-up reminders.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reminders..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-teal-500"
            />
          </div>
        </div>

        {!patientId ? (
          <EmptyState message="Select a patient to view reminders." />
        ) : loading ? (
          <EmptyState message="Loading reminder information..." />
        ) : filteredReminders.length === 0 ? (
          <EmptyState message="No reminders found for this patient." />
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredReminders.map((reminder) => {
              const isOverdue = escalations.some(
                (item) => item.reminder_id === reminder.reminder_id
              )

              return (
                <div
                  key={reminder.reminder_id}
                  className="flex flex-col justify-between gap-4 px-5 py-4 transition hover:bg-slate-50/70 lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="rounded-lg bg-teal-50 p-2.5 text-sky-700">
                      <Bell size={18} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-800">
                        {reminder.task_title}
                      </h3>

                      <p className="mt-1 break-words text-xs text-slate-500">
                        {reminder.message}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <CalendarDays size={13} />
                        Due: {formatDate(reminder.due_date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {isOverdue && (
                      <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                        Overdue
                      </span>
                    )}

                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${
                        reminder.status === 'completed'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-amber-200 bg-amber-50 text-amber-700'
                      }`}
                    >
                      {reminder.status}
                    </span>

                    {reminder.status !== 'completed' && (
                      <button
                        onClick={() => handleComplete(reminder.reminder_id)}
                        disabled={completingId === reminder.reminder_id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                      >
                        {completingId === reminder.reminder_id ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : (
                          <Check size={14} />
                        )}
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing {filteredReminders.length} reminder(s).
          </p>
        </div>
      </section>

      {/* Safety notice */}
      <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-slate-500" />
        <p className="text-xs leading-5 text-slate-600">
          Reminders are tracked in this application only. No external notification
          is sent; overdue tasks are flagged for human review and do not trigger
          automatic clinical decisions.
        </p>
      </div>
    </div>
  )
}

function MetricCard({ label, value, detail, icon: Icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{detail}</p>
        </div>

        <div className={`rounded-lg p-2.5 ${colors[color]}`}>
          <Icon size={18} />
        </div>
      </div>
    </div>
  )
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
      <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-400">
        <ClipboardList size={22} />
      </div>
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  )
}
