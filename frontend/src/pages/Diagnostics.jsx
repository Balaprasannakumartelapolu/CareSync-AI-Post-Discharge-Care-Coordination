
import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FlaskConical,
  Plus,
  RefreshCw,
  Search,
    UserRound,
} from 'lucide-react'
import { api } from '../services/api'
import PatientSelector from '../components/PatientSelector'

const getPatientName = (patient) =>
  patient?.full_name ||
  patient?.name ||
  patient?.patient_name ||
  patient?.first_name ||
  'Unnamed Patient'

const formatDate = (date) => {
  if (!date) return 'Not specified'

  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return date

  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

export default function Diagnostics() {
  const [patients, setPatients] = useState([])
  const [workflows, setWorkflows] = useState([])
  const [patientId, setPatientId] = useState('')
  const [workflowId, setWorkflowId] = useState('')
  const [testName, setTestName] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [diagnostics, setDiagnostics] = useState([])
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [updatingId, setUpdatingId] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const selectedPatient = patients.find(
    (patient) => patient.id === patientId
  )

  const patientWorkflows = workflows.filter(
    (workflow) => workflow.patient_id === patientId
  )

  const completedCount = diagnostics.filter(
    (task) => task.status === 'completed'
  ).length

  const scheduledCount = diagnostics.filter(
    (task) => task.status === 'scheduled'
  ).length

  const pendingCount = diagnostics.filter(
    (task) => task.status !== 'completed'
  ).length

  const filteredDiagnostics = useMemo(() => {
    const query = search.toLowerCase().trim()

    if (!query) return diagnostics

    return diagnostics.filter((task) =>
      (task.test_name || '').toLowerCase().includes(query)
    )
  }, [diagnostics, search])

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

  const loadDiagnostics = async (id = patientId) => {
    if (!id) {
      setDiagnostics([])
      return
    }

    try {
      const data = await api.get(`/api/diagnostics/${id}`)
      setDiagnostics(data?.pending_tests || [])
    } catch (err) {
      setError(err.message || 'Unable to load diagnostic tasks.')
    }
  }

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (patientId) {
      setWorkflowId('')
      loadDiagnostics(patientId)
    } else {
      setDiagnostics([])
    }
  }, [patientId])

  useEffect(() => {
    if (patientWorkflows.length > 0) {
      setWorkflowId(patientWorkflows[0].workflow_id)
    } else {
      setWorkflowId('')
    }
  }, [patientId, workflows])

  const handleCreateDiagnostic = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!patientId || !workflowId) {
      setError('Select a patient and an associated care workflow.')
      return
    }

    if (testName.trim().length < 2) {
      setError('Enter a valid diagnostic test name.')
      return
    }

    setCreating(true)

    try {
      await api.post('/api/diagnostics/', {
        patient_id: patientId,
        workflow_id: workflowId,
        test_name: testName.trim(),
        due_date: dueDate || null,
      })

      setSuccess('Diagnostic task created successfully.')
      setTestName('')
      setDueDate('')

      await loadDiagnostics(patientId)
    } catch (err) {
      setError(err.message || 'Unable to create diagnostic task.')
    } finally {
      setCreating(false)
    }
  }

  const handleStatusUpdate = async (taskId, status) => {
    setError('')
    setSuccess('')
    setUpdatingId(taskId)

    try {
      await api.patch(`/api/diagnostics/${taskId}/status`, {
        status,
      })

      setSuccess('Diagnostic status updated successfully.')
      await loadDiagnostics(patientId)
    } catch (err) {
      setError(err.message || 'Unable to update diagnostic status.')
    } finally {
      setUpdatingId('')
    }
  }

  const handleRefresh = async () => {
    setError('')
    setSuccess('')
    await loadInitialData()
    await loadDiagnostics(patientId)
  }

  return (
    <div className="space-y-6 text-slate-800">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Care Coordination</span>
            <span>/</span>
            <span>Diagnostics</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Diagnostic Tracking
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Coordinate and monitor post-discharge diagnostic tests.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} />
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
          label="Total Diagnostic Tests"
          value={diagnostics.length}
          detail="For selected patient"
          icon={FlaskConical}
          color="blue"
        />
        <MetricCard
          label="Pending Tests"
          value={pendingCount - scheduledCount}
          detail="Awaiting completion"
          icon={Clock3}
          color="amber"
        />
        <MetricCard
          label="Scheduled Tests"
          value={scheduledCount}
          detail="Scheduled for follow-up"
          icon={CalendarDays}
          color="violet"
        />
        <MetricCard
          label="Completed Tests"
          value={completedCount}
          detail="Marked as completed"
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Create diagnostic */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <div className="rounded-lg bg-cyan-50 p-2 text-cyan-700">
            <Plus size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Create Diagnostic Task
            </h2>
            <p className="text-xs text-slate-500">
              Add a diagnostic test to a patient's care workflow.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateDiagnostic} className="space-y-4 p-5">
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
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                required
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
                Diagnostic Test Name
              </label>

              <input
                type="text"
                value={testName}
                onChange={(event) => setTestName(event.target.value)}
                placeholder="e.g. Complete Blood Count (CBC)"
                minLength={2}
                maxLength={150}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Due Date <span className="font-normal text-slate-400">(optional)</span>
              </label>

              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </div>
          </div>

          {selectedPatient && (
            <div className="flex items-center gap-3 rounded-lg border border-cyan-100 bg-cyan-50/50 p-3">
              <UserRound size={18} className="text-cyan-700" />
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
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} />
              {creating ? 'Creating...' : 'Create Diagnostic Task'}
            </button>
          </div>
        </form>
      </section>

      {/* Diagnostic list */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Diagnostic Tasks
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              View and update diagnostic tracking status.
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
              placeholder="Search diagnostic tests..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {!patientId ? (
          <EmptyState message="Select a patient to view diagnostic tasks." />
        ) : loading ? (
          <EmptyState message="Loading diagnostic information..." />
        ) : filteredDiagnostics.length === 0 ? (
          <EmptyState message="No diagnostic tasks found for this patient." />
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredDiagnostics.map((task) => (
              <div
                key={task.task_id}
                className="flex flex-col justify-between gap-4 px-5 py-4 transition hover:bg-slate-50/70 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-lg bg-sky-50 p-2.5 text-sky-700">
                    <FlaskConical size={18} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-800">
                      {task.test_name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Task ID: {task.task_id}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <CalendarDays size={13} />
                      Due: {formatDate(task.due_date)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${
                      statusStyles[task.status] || statusStyles.pending
                    }`}
                  >
                    {task.status}
                  </span>

                  <select
                    value={task.status}
                    disabled={updatingId === task.task_id}
                    onChange={(event) =>
                      handleStatusUpdate(task.task_id, event.target.value)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-cyan-500 disabled:opacity-50"
                  >
                    <option value="pending">Pending</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                  </select>

                  {updatingId === task.task_id && (
                    <RefreshCw size={15} className="animate-spin text-cyan-700" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing {filteredDiagnostics.length} diagnostic task(s).
          </p>
        </div>
      </section>

    </div>
  )
}

function MetricCard({ label, value, detail, icon: Icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    violet: 'bg-violet-50 text-violet-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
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
