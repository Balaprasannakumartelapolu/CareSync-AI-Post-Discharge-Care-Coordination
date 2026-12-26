
import { useEffect, useState } from 'react'
import {
  FileBarChart,
  Users,
  ClipboardList,
  CheckCircle2,
  Clock3,
  TrendingUp,
  CalendarDays,
  FlaskConical,
  Bell,
  AlertTriangle,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  Download,
  FileText,
  Activity,
  XCircle,
  PlayCircle,
} from 'lucide-react'
import { api } from '../services/api'

const getPatientName = (patient) =>
  patient?.name ||
  patient?.full_name ||
  patient?.patient_name ||
  'Unnamed Patient'

const formatDate = (value) => {
  if (!value) return 'Not specified'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatStatus = (value) =>
  (value || 'unknown')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())

export default function Reports() {
  const [patients, setPatients] = useState([])
  const [patientId, setPatientId] = useState('')
  const [report, setReport] = useState(null)
  const [loadingPatients, setLoadingPatients] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const selectedPatient = patients.find(
    (patient) => patient.id === patientId
  )

  const loadPatients = async () => {
    setLoadingPatients(true)
    setError('')

    try {
      const data = await api.get('/api/patients/')
      const list = Array.isArray(data) ? data : data?.patients || []

      setPatients(list)

      if (list.length > 0) {
        setPatientId((current) => current || list[0].id)
      }
    } catch (err) {
      setError(err.message || 'Unable to load patients.')
    } finally {
      setLoadingPatients(false)
    }
  }

  const generateReport = async (id = patientId) => {
    if (!id) {
      setError('Please select a patient.')
      return
    }

    setGenerating(true)
    setError('')
    setSuccess('')

    try {
      const data = await api.get(`/api/reports/${id}`)
      setReport(data)
      setSuccess('Patient report generated successfully.')
    } catch (err) {
      setReport(null)
      setError(err.message || 'Unable to generate report.')
    } finally {
      setGenerating(false)
    }
  }

  useEffect(() => {
    loadPatients()
  }, [])

  useEffect(() => {
    if (patientId) {
      generateReport(patientId)
    } else {
      setReport(null)
    }
  }, [patientId])

  const handleRefresh = async () => {
    await loadPatients()
    if (patientId) await generateReport(patientId)
  }

  const summary = report?.summary || {}
  const execution = report?.execution_summary || {}
  const latest = report?.latest_workflow
  const records = report?.execution_records || []
  const breakdown = report?.task_status_breakdown || {}

  const statusStyle = (status) => {
    if (status === 'completed') {
      return 'border-emerald-200 bg-emerald-50 text-emerald-700'
    }

    if (['failed', 'rejected'].includes(status)) {
      return 'border-red-200 bg-red-50 text-red-700'
    }

    if (
      ['pending', 'pending_review', 'awaiting_human_review',
        'awaiting_patient_choice', 'requires_details'].includes(status)
    ) {
      return 'border-amber-200 bg-amber-50 text-amber-700'
    }

    return 'border-slate-200 bg-slate-50 text-slate-600'
  }

  return (
    <div className="space-y-6 text-slate-800">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Intelligence</span>
            <span>/</span>
            <span>Reports</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Patient Reports
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review patient care performance, workflow progress and agent operations.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            disabled={generating || loadingPatients}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={generating ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            onClick={() => window.print()}
            disabled={!report}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
          >
            <Download size={15} />
            Print / Save PDF
          </button>
        </div>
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

      {/* Patient selection */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
            <Users size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Report Configuration
            </h2>
            <p className="text-xs text-slate-500">
              Select a patient to generate their report.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={patientId}
            onChange={(event) => setPatientId(event.target.value)}
            disabled={loadingPatients}
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-500"
          >
            <option value="">Select a patient</option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {getPatientName(patient)} — {patient.id}
              </option>
            ))}
          </select>

          <button
            onClick={() => generateReport()}
            disabled={!patientId || generating}
            className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
          >
            {generating ? 'Generating...' : 'Generate Report'}
          </button>
        </div>

        {selectedPatient && (
          <p className="mt-3 break-all text-xs text-slate-500">
            Selected patient: {getPatientName(selectedPatient)} · {patientId}
          </p>
        )}
      </section>

      {!report && !generating && (
        <EmptyState message="Select a patient to generate their report." />
      )}

      {generating && (
        <EmptyState message="Generating patient care report..." />
      )}

      {report && !generating && (
        <div id="patient-report" className="space-y-6">
          {/* Report identity */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-teal-50 p-3 text-teal-700">
                  <FileText size={21} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Post-Discharge Care Report
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Patient: {report.patient_name || getPatientName(selectedPatient)}
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                Report Generated
              </span>
            </div>

            <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
              <Info label="Patient ID" value={report.patient_id} />
              <Info label="Total Workflows" value={report.total_workflows ?? 0} />
              <Info
                label="Latest Workflow"
                value={latest?.status ? formatStatus(latest.status) : 'Not available'}
              />
            </div>

            {latest && (
              <div className="mt-4 rounded-lg bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-500">
                  Latest Workflow ID
                </p>
                <p className="mt-1 break-all text-xs text-slate-700">
                  {latest.workflow_id}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Last updated: {formatDate(latest.updated_at)}
                </p>
              </div>
            )}
          </section>

          {/* Care task metrics */}
          <section>
            <SectionHeading
              title="Care Task Performance"
              description="Completion is calculated from care tasks marked completed."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Total Care Tasks"
                value={summary.total_care_tasks ?? 0}
                detail="Recorded care tasks"
                icon={ClipboardList}
                color="blue"
              />
              <MetricCard
                label="Completed Tasks"
                value={summary.completed_tasks ?? 0}
                detail="Marked as completed"
                icon={CheckCircle2}
                color="emerald"
              />
              <MetricCard
                label="Pending Tasks"
                value={summary.pending_tasks ?? 0}
                detail="Awaiting completion"
                icon={Clock3}
                color="amber"
              />
              <MetricCard
                label="Completion Rate"
                value={`${summary.completion_rate ?? 0}%`}
                detail="Care task completion"
                icon={TrendingUp}
                color="violet"
              />
            </div>
          </section>

          {/* Progress */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Care Plan Completion
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Based on completed care tasks.
                </p>
              </div>
              <span className="text-xl font-semibold text-teal-700">
                {summary.completion_rate ?? 0}%
              </span>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-600 transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, Number(summary.completion_rate) || 0))}%`,
                }}
              />
            </div>

            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>{summary.completed_tasks ?? 0} completed</span>
              <span>{summary.pending_tasks ?? 0} pending</span>
            </div>
          </section>

          {/* Agent execution metrics */}
          <section>
            <SectionHeading
              title="Agent Execution Overview"
              description="Recorded agent operations. These are separate from care-task completion."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <MetricCard
                label="Total Agent Operations"
                value={execution.total_agent_operations ?? 0}
                detail="Recorded execution operations"
                icon={Activity}
                color="blue"
              />
              <MetricCard
                label="Successful Operations"
                value={execution.successful_agent_operations ?? 0}
                detail="Agent operations processed successfully"
                icon={CheckCircle2}
                color="emerald"
              />
              <MetricCard
                label="Failed Operations"
                value={execution.failed_agent_operations ?? 0}
                detail="Operations recorded as failed"
                icon={XCircle}
                color="red"
              />
              <MetricCard
                label="Awaiting Patient Choice"
                value={execution.awaiting_patient_choice ?? 0}
                detail="Waiting for patient selection"
                icon={Users}
                color="amber"
              />
              <MetricCard
                label="Awaiting Human Review"
                value={execution.awaiting_human_review ?? 0}
                detail="Requires human review"
                icon={ShieldCheck}
                color="violet"
              />
              <MetricCard
                label="Tracked Operations"
                value={execution.tracked ?? 0}
                detail="Coordination items tracked"
                icon={FileBarChart}
                color="blue"
              />
              <MetricCard
                label="Reminders Prepared"
                value={execution.reminders_prepared ?? 0}
                detail="Prepared, not necessarily sent"
                icon={Bell}
                color="amber"
              />
              <MetricCard
                label="Requires Details"
                value={execution.requires_details ?? 0}
                detail="Needs additional information"
                icon={AlertTriangle}
                color="red"
              />
              <MetricCard
                label="Manual Coordination"
                value={execution.manual_coordination ?? 0}
                detail="Requires manual follow-up"
                icon={ClipboardList}
                color="violet"
              />
            </div>
          </section>

          {/* Execution history */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <Activity size={18} className="text-teal-700" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Agent Execution History
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Operations recorded for this patient's workflows.
                </p>
              </div>
              <span className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {records.length} records
              </span>
            </div>

            {records.length === 0 ? (
              <div className="px-5 py-9 text-center">
                <PlayCircle size={25} className="mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-medium text-slate-700">
                  No agent execution records yet
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Agent execution records will appear here after an approved
                  workflow is executed.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {records.map((record, index) => (
                  <div
                    key={record.id || `${record.tool_name}-${index}`}
                    className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="text-sm font-medium text-slate-800">
                        {formatStatus(record.tool_name || record.action || 'Agent operation')}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {record.details || record.action || 'Execution record'}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatDate(record.created_at)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {record.simulation && (
                        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs text-blue-700">
                          Simulation
                        </span>
                      )}
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(record.status || record.log_status)}`}>
                        {formatStatus(record.status || record.log_status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Coordination overview */}
          <section>
            <SectionHeading
              title="Coordination Overview"
              description="Appointment, diagnostic and reminder records."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Appointments Tracked"
                value={summary.appointments_tracked ?? 0}
                detail="Recorded appointments"
                icon={CalendarDays}
                color="blue"
              />
              <MetricCard
                label="Diagnostics Tracked"
                value={summary.diagnostics_tracked ?? 0}
                detail="Recorded diagnostic tests"
                icon={FlaskConical}
                color="violet"
              />
              <MetricCard
                label="Pending Reminders"
                value={summary.pending_reminders ?? 0}
                detail="Awaiting completion"
                icon={Bell}
                color="amber"
              />
              <MetricCard
                label="Overdue Reminders"
                value={summary.overdue_reminders ?? 0}
                detail="Require human review"
                icon={AlertTriangle}
                color="red"
              />
            </div>
          </section>

          {/* Workflow status */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">
              Workflow Status Overview
            </h2>

            <div className="mt-3 flex flex-wrap gap-2">
              {(report.workflow_statuses || []).length > 0 ? (
                report.workflow_statuses.map((status, index) => (
                  <span
                    key={`${status}-${index}`}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium ${statusStyle(status)}`}
                  >
                    {formatStatus(status)}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-500">
                  No workflow statuses available.
                </p>
              )}
            </div>
          </section>

          {/* Task status breakdown */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">
              Task Status Breakdown
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Current database status of each care task.
            </p>

            {Object.keys(breakdown).length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                No task status data available.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(breakdown).map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
                  >
                    <span className="text-sm text-slate-600">
                      {formatStatus(status)}
                    </span>
                    <span className="text-lg font-semibold text-slate-900">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Completed tasks */}
          <TaskSection
            title="Completed Care Tasks"
            description="Tasks recorded as completed."
            tasks={report.completed_tasks || []}
            statusStyle={statusStyle}
            emptyMessage="No completed care tasks recorded."
          />

          {/* Pending tasks */}
          <TaskSection
            title="Pending Care Tasks"
            description="Tasks that have not yet been marked as completed."
            tasks={report.pending_tasks || []}
            statusStyle={statusStyle}
            emptyMessage="No pending care tasks."
          />

          {/* Overdue reminders */}
          <section className="overflow-hidden rounded-xl border border-red-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-red-100 bg-red-50/60 px-5 py-4">
              <AlertTriangle size={18} className="text-red-600" />
              <div>
                <h2 className="text-sm font-semibold text-red-900">
                  Overdue Reminders
                </h2>
                <p className="mt-1 text-xs text-red-700">
                  Pending reminders whose due dates have passed.
                </p>
              </div>
              <span className="ml-auto rounded-full border border-red-200 bg-white px-3 py-1 text-xs font-semibold text-red-700">
                {summary.overdue_reminders ?? 0}
              </span>
            </div>

            {(report.overdue_reminders || []).length === 0 ? (
              <div className="px-5 py-7 text-center">
                <CheckCircle2 size={23} className="mx-auto mb-2 text-emerald-600" />
                <p className="text-sm font-medium text-slate-700">
                  No overdue reminders
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  No pending reminder has passed its due date.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-red-100">
                {report.overdue_reminders.map((reminder) => (
                  <div
                    key={reminder.reminder_id}
                    className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="text-sm font-medium text-slate-800">
                        {reminder.task_title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Due: {formatDate(reminder.due_date)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {reminder.message}
                      </p>
                    </div>
                    <span className="w-fit rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                      Overdue
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Human review notice */}
          {report.requires_human_review && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <ShieldCheck size={19} className="mt-0.5 shrink-0 text-amber-700" />
              <div>
                <h3 className="text-sm font-semibold text-amber-900">
                  Human Review Required
                </h3>
                <p className="mt-1 text-xs leading-5 text-amber-800">
                  This report summarizes recorded care coordination activity.
                  It is not a clinical assessment or treatment recommendation.
                  Authorized healthcare professionals must review relevant
                  patient care decisions.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function SectionHeading({ title, description }) {
  return (
    <div className="mb-3">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 break-all text-sm font-semibold text-slate-800">
        {value ?? 'Not available'}
      </p>
    </div>
  )
}

function MetricCard({ label, value, detail, icon: Icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    violet: 'bg-violet-50 text-violet-700',
    red: 'bg-red-50 text-red-700',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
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

function TaskSection({
  title,
  description,
  tasks,
  statusStyle,
  emptyMessage,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>

      {tasks.length === 0 ? (
        <div className="px-5 py-8 text-center text-sm text-slate-400">
          {emptyMessage}
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <div
              key={task.task_id}
              className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="text-sm font-medium text-slate-800">
                  {task.task_title}
                </h3>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
                  <span>{formatStatus(task.task_type)}</span>
                  <span>Priority: {task.priority || 'Normal'}</span>
                  <span>Due: {formatDate(task.due_date)}</span>
                </div>
                <p className="mt-1 break-all text-xs text-slate-400">
                  Task ID: {task.task_id}
                </p>
              </div>

              <span
                className={`w-fit rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(task.status)}`}
              >
                {formatStatus(task.status)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center">
      <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-400">
        <FileBarChart size={22} />
      </div>
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  )
}
