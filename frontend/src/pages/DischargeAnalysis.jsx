import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  FileText,
  HeartPulse,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
  X,
  Zap
} from 'lucide-react'
import { api } from '../services/api'
import PatientSelector from '../components/PatientSelector'

const SAMPLE_SUMMARY = `Patient: Demo Patient
Discharge context: Recovering at home after a hospital admission. The treating team has requested routine post-discharge follow-up.
Follow-up: Arrange a review with the treating department within the timeframe specified by the clinician.
Medication instructions: Continue medicines exactly as documented in the signed discharge prescription. Confirm medicine availability with the care team if needed.
Diagnostics: Complete any investigations listed in the discharge instructions and share the results with the treating clinician.
Patient guidance: Contact the treating hospital if symptoms worsen or if clarification about the discharge instructions is needed.`

const statusClass = (status) => {
  const value = String(status || '').toLowerCase()

  if (value.includes('approved') || value.includes('completed') || value.includes('tracked')) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }
  if (value.includes('awaiting') || value.includes('review') || value.includes('pending')) {
    return 'border-amber-200 bg-amber-50 text-amber-700'
  }
  if (value.includes('reject') || value.includes('failed') || value.includes('error')) {
    return 'border-red-200 bg-red-50 text-red-700'
  }
  return 'border-slate-200 bg-slate-100 text-slate-700'
}

function Metric({ label, value, icon: Icon, accent = 'teal' }) {
  const accents = {
    teal: 'bg-teal-50 text-teal-700',
    blue: 'bg-blue-50 text-blue-700',
    violet: 'bg-violet-50 text-violet-700'
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <span className={`rounded-xl p-2 ${accents[accent] || accents.teal}`}>
          <Icon size={17} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
    </div>
  )
}

function SectionHeading({ eyebrow, title, description, icon: Icon }) {
  return (
    <div className="flex items-start gap-3">
      <span className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
        <Icon size={19} />
      </span>
      <div>
        {eyebrow && (
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700">
            {eyebrow}
          </p>
        )}
        <h3 className="mt-0.5 text-sm font-bold text-slate-900">{title}</h3>
        {description && <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>}
      </div>
    </div>
  )
}

export default function DischargeAnalysis() {
  const [patients, setPatients] = useState([])
  const [workflows, setWorkflows] = useState([])
  const [patientId, setPatientId] = useState('')
  const [dischargeText, setDischargeText] = useState('')
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedWorkflow, setSelectedWorkflow] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const selectedPatient = useMemo(
    () => patients.find((patient) => patient.id === patientId),
    [patients, patientId]
  )

  const loadData = useCallback(async () => {
    setPageLoading(true)
    setError('')

    try {
      const [patientData, workflowData] = await Promise.all([
        api.get('/api/patients/'),
        api.get('/api/workflows/')
      ])

      setPatients(Array.isArray(patientData) ? patientData : [])
      setWorkflows(Array.isArray(workflowData) ? workflowData : [])
    } catch (err) {
      setError(err.message || 'Unable to load discharge analysis data.')
    } finally {
      setPageLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const analyzeDischarge = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!patientId) {
      setError('Select a registered patient before starting the analysis.')
      return
    }

    if (dischargeText.trim().length < 20) {
      setError('The discharge summary must contain at least 20 characters.')
      return
    }

    setLoading(true)

    try {
      const result = await api.post('/api/workflows/analyze', {
        patient_id: patientId,
        discharge_text: dischargeText.trim()
      })

      setSuccess('Analysis completed. The generated care plan is ready for human review.')
      setDischargeText('')
      await loadData()
      setSelectedWorkflow(result)
    } catch (err) {
      setError(err.message || 'Discharge analysis failed.')
    } finally {
      setLoading(false)
    }
  }

  const viewWorkflow = async (workflowId) => {
    setDetailLoading(true)
    setError('')

    try {
      const result = await api.get(`/api/workflows/${workflowId}`)
      setSelectedWorkflow(result)
    } catch (err) {
      setError(err.message || 'Unable to retrieve workflow details.')
    } finally {
      setDetailLoading(false)
    }
  }

  const tasks = selectedWorkflow?.tasks || selectedWorkflow?.care_plan?.tasks || []
  const completedWorkflows = workflows.filter((item) =>
    String(item.status || '').toLowerCase().includes('completed')
  ).length
  const pendingWorkflows = workflows.length - completedWorkflows

  return (
    <div className="space-y-6 pb-8">
      {/* Page header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-teal-800">
            <Sparkles size={12} />
            AI-powered care coordination
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Discharge Analysis
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
            Turn discharge instructions into structured follow-up workflows, with a human review checkpoint before execution.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={pageLoading || loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-teal-200 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={15} className={pageLoading ? 'animate-spin' : ''} />
          Refresh data
        </button>
      </section>

      {/* Alerts */}
      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div role="status" className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Snapshot metrics */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Metric label="Registered patients" value={pageLoading ? '—' : patients.length} icon={UserRound} accent="teal" />
        <Metric label="Care workflows" value={pageLoading ? '—' : workflows.length} icon={ClipboardList} accent="blue" />
        <Metric label="Awaiting attention" value={pageLoading ? '—' : pendingWorkflows} icon={Clock3} accent="violet" />
      </section>

      {/* Main analysis workspace */}
      <section className="grid items-start gap-5 2xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.75fr)]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 px-5 py-5 text-white sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="rounded-xl border border-white/15 bg-white/10 p-2.5">
                  <FileText size={20} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-200">
                    New workflow
                  </p>
                  <h3 className="mt-0.5 text-lg font-bold">Analyze a discharge summary</h3>
                </div>
              </div>
              <span className="rounded-full border border-teal-200/20 bg-teal-300/10 px-3 py-1 text-[10px] font-semibold text-teal-100">
                Human approval required
              </span>
            </div>
            <p className="mt-3 max-w-2xl text-xs leading-5 text-slate-300">
              Select a patient and provide the discharge text. CareSync will extract coordination requirements and prepare a reviewable care plan.
            </p>
          </div>

          <form onSubmit={analyzeDischarge} className="space-y-5 p-5 sm:p-6">
            {/* Patient selector */}
            <div>
              <label htmlFor="discharge-patient" className="mb-2 block text-sm font-semibold text-slate-800">
                Patient record
              </label>
              <PatientSelector
                patients={patients}
                value={patientId}
                onChange={setPatientId}
                disabled={pageLoading || loading}
                label=""
                placeholder="Search patient name or ID..."
              />

              {selectedPatient && (
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-teal-100 bg-teal-50/60 px-3.5 py-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-teal-900">
                    <CheckCircle2 size={14} />
                    {selectedPatient.name}
                  </span>
                  {selectedPatient.age != null && <span className="text-teal-800/70">Age {selectedPatient.age}</span>}
                  {selectedPatient.gender && <span className="text-teal-800/70">{selectedPatient.gender}</span>}
                  <span className="text-teal-800/70">Patient selected</span>
                </div>
              )}

              {patients.length === 0 && !pageLoading && (
                <p className="mt-2 text-xs text-amber-700">
                  No patient records found. Register a synthetic demo patient before starting an analysis.
                </p>
              )}
            </div>

            {/* Summary input */}
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="discharge-summary" className="text-sm font-semibold text-slate-800">
                  Discharge summary
                </label>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span>{dischargeText.length.toLocaleString()} characters</span>
                  <button
                    type="button"
                    onClick={() => setDischargeText(SAMPLE_SUMMARY)}
                    disabled={loading}
                    className="font-semibold text-teal-700 transition hover:text-teal-900 disabled:opacity-50"
                  >
                    Load demo text
                  </button>
                  <button
                    type="button"
                    onClick={() => setDischargeText('')}
                    disabled={loading || !dischargeText}
                    className="font-semibold text-slate-500 transition hover:text-slate-800 disabled:opacity-40"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <textarea
                id="discharge-summary"
                value={dischargeText}
                onChange={(event) => setDischargeText(event.target.value)}
                disabled={loading}
                rows={11}
                maxLength={30000}
                placeholder="Paste the discharge summary text here. Include only the relevant discharge instructions and use synthetic data for demonstrations..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-50 disabled:bg-slate-50"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] leading-5 text-slate-400">
                  Minimum 20 characters · Maximum 30,000 characters
                </p>
                <p className={`text-[11px] font-medium ${dischargeText.trim().length >= 20 ? 'text-emerald-700' : 'text-slate-400'}`}>
                  {dischargeText.trim().length >= 20 ? 'Ready for analysis' : `${Math.max(0, 20 - dischargeText.trim().length)} more characters required`}
                </p>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || pageLoading || patients.length === 0 || !patientId || dischargeText.trim().length < 20}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  AI agents are analyzing the summary...
                </>
              ) : (
                <>
                  <Sparkles size={17} />
                  Analyze discharge with AI
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>

            {loading && (
              <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-teal-900">
                  <span className="inline-flex items-center gap-2"><Zap size={14} /> CareSync analysis in progress</span>
                  <span className="animate-pulse">Processing</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-teal-100">
                  <div className="h-full w-2/3 animate-pulse rounded-full bg-teal-600" />
                </div>
                <p className="mt-2 text-[11px] text-teal-800/80">
                  Extracting discharge information and preparing suggested care tasks. Please keep this page open.
                </p>
              </div>
            )}
          </form>
        </div>

        {/* Right rail */}
        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionHeading
              eyebrow="Workflow pipeline"
              title="What happens next"
              description="A reviewable process from discharge text to coordinated follow-up."
              icon={Activity}
            />
            <div className="mt-5 space-y-0">
              {[
                { title: 'Extract discharge information', detail: 'Identify instructions and follow-up needs.', icon: FileText },
                { title: 'Generate care tasks', detail: 'Structure tasks, priorities and due dates.', icon: ClipboardList },
                { title: 'Human review', detail: 'An authorized person reviews the proposed plan.', icon: ShieldCheck },
                { title: 'Coordinate follow-ups', detail: 'Approved tasks are routed to relevant agents.', icon: Stethoscope }
              ].map((step, index, array) => {
                const Icon = step.icon
                return (
                  <div key={step.title} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < array.length - 1 && (
                      <span className="absolute left-[15px] top-8 h-[calc(100%-18px)] w-px bg-slate-200" />
                    )}
                    <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-teal-100 bg-teal-50 text-teal-700">
                      <Icon size={15} />
                    </span>
                    <div className="pt-0.5">
                      <p className="text-xs font-bold text-slate-800">{step.title}</p>
                      <p className="mt-1 text-[11px] leading-5 text-slate-500">{step.detail}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <div className="flex items-center gap-2 text-amber-900">
              <ShieldCheck size={18} />
              <h3 className="text-sm font-bold">Clinical oversight</h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-amber-900/80">
              AI output is for care coordination support only. An authorized healthcare professional must review and approve consequential actions. CareSync does not diagnose, prescribe or change treatment.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <HeartPulse size={17} className="text-teal-700" />
              <h3 className="text-sm font-bold text-slate-900">Analysis workspace</h3>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Completed</p>
                <p className="mt-1 text-xl font-bold text-emerald-700">{pageLoading ? '—' : completedWorkflows}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Need attention</p>
                <p className="mt-1 text-xl font-bold text-amber-700">{pageLoading ? '—' : pendingWorkflows}</p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-slate-500">
              Counts reflect the workflow statuses returned by the current CareSync API.
            </p>
          </section>
        </aside>
      </section>

      {/* Workflow history */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-teal-700">Care coordination records</p>
            <h3 className="mt-1 text-base font-bold text-slate-900">Workflow history</h3>
            <p className="mt-1 text-xs text-slate-500">Review previously generated discharge workflows and their current status.</p>
          </div>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
            {workflows.length} records
          </span>
        </div>

        {pageLoading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-slate-500">
            <Loader2 size={18} className="animate-spin" /> Loading workflow records...
          </div>
        ) : workflows.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <ClipboardList size={23} />
            </span>
            <p className="mt-3 text-sm font-semibold text-slate-800">No workflows yet</p>
            <p className="mt-1 text-xs text-slate-500">Your generated discharge workflows will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead className="bg-slate-50/80">
                <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Workflow</th>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workflows.map((workflow) => (
                  <tr key={workflow.workflow_id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="text-xs font-semibold text-slate-800">{workflow.workflow_id?.slice(0, 18) || '—'}...</p>
                      <p className="mt-1 text-[10px] text-slate-400">Care workflow</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-xs font-medium text-slate-700">{workflow.patient_id?.slice(0, 18) || '—'}...</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusClass(workflow.status)}`}>
                        {String(workflow.status || 'unknown').replaceAll('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => viewWorkflow(workflow.workflow_id)}
                        disabled={detailLoading}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-teal-700 transition hover:bg-teal-50 disabled:opacity-50"
                      >
                        {detailLoading ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />}
                        View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Workflow details modal */}
      {selectedWorkflow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedWorkflow(null)
          }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="workflow-detail-title" className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-950 px-5 py-4 text-white sm:px-6">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-teal-300">Care coordination record</p>
                <h3 id="workflow-detail-title" className="mt-1 text-lg font-bold">Workflow details</h3>
                <p className="mt-1 truncate text-[11px] text-slate-300">{selectedWorkflow.workflow_id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWorkflow(null)}
                aria-label="Close workflow details"
                className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[calc(92vh-76px)] space-y-5 overflow-y-auto p-5 sm:p-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Patient ID</p>
                  <p className="mt-1 break-all text-sm font-semibold text-slate-800">{selectedWorkflow.patient_id || '—'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Workflow status</p>
                  <span className={`mt-2 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClass(selectedWorkflow.status)}`}>
                    {String(selectedWorkflow.status || 'unknown').replaceAll('_', ' ')}
                  </span>
                </div>
              </div>

              <section>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900">Generated care tasks</h4>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{tasks.length} tasks</span>
                </div>
                {tasks.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                    No care tasks were returned for this workflow.
                  </p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {tasks.map((task, index) => (
                      <div key={task.id || task.task_id || index} className="rounded-xl border border-slate-200 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h5 className="text-sm font-semibold text-slate-800">{task.title || task.task_title || 'Care task'}</h5>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusClass(task.status)}`}>
                            {String(task.status || 'pending').replaceAll('_', ' ')}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-slate-500">
                          {task.description || task.source_instruction || 'No additional description supplied.'}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-slate-500">
                          <span className="inline-flex items-center gap-1"><ClipboardList size={12} /> {task.type || task.task_type || 'General'}</span>
                          <span className="inline-flex items-center gap-1"><Activity size={12} /> {task.priority || 'Medium'} priority</span>
                          <span className="inline-flex items-center gap-1"><CalendarDays size={12} /> {task.due_date || 'No due date'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {selectedWorkflow.discharge_data && (
                <section>
                  <h4 className="mb-2 text-sm font-bold text-slate-900">Extracted discharge information</h4>
                  <pre className="max-h-64 overflow-auto rounded-xl bg-slate-950 p-4 text-[11px] leading-5 text-teal-100">
                    {JSON.stringify(selectedWorkflow.discharge_data, null, 2)}
                  </pre>
                </section>
              )}

              {selectedWorkflow.agent_activity?.length > 0 && (
                <section>
                  <h4 className="mb-3 text-sm font-bold text-slate-900">Agent activity timeline</h4>
                  <div className="space-y-3">
                    {selectedWorkflow.agent_activity.map((activity, index) => (
                      <div key={index} className="flex gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                          <Zap size={13} />
                        </span>
                        <div className="min-w-0 flex-1 rounded-xl border border-slate-200 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-800">{activity.agent || activity.agent_name || 'CareSync Agent'}</p>
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusClass(activity.status)}`}>
                              {activity.status || 'recorded'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">{activity.action || 'Activity recorded'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-900">
                <ShieldCheck size={15} className="mt-0.5 shrink-0" />
                AI-generated care tasks are coordination suggestions. An authorized healthcare professional must review them before consequential actions.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
