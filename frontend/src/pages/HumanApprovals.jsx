
import { useEffect, useState } from 'react'
import {
  ShieldCheck,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  X,
  Loader2,
  RefreshCw,
  AlertCircle,
  Play,
  CalendarDays,
  Activity,
  UserRound,
  FileText,
} from 'lucide-react'
import { api } from '../services/api'

export default function HumanApprovals() {
  const [workflows, setWorkflows] = useState([])
  const [approvals, setApprovals] = useState([])
  const [selectedWorkflow, setSelectedWorkflow] = useState(null)

  const [reviewer, setReviewer] = useState('')
  const [decisionNote, setDecisionNote] = useState('')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [executingId, setExecutingId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [workflowData, approvalData] = await Promise.all([
        api.get('/api/workflows/'),
        api.get('/api/approvals/'),
      ])

      setWorkflows(Array.isArray(workflowData) ? workflowData : [])
      setApprovals(Array.isArray(approvalData) ? approvalData : [])
    } catch (err) {
      setError(err.message || 'Unable to load approval records.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const getWorkflowId = (workflow) =>
    workflow?.workflow_id || workflow?.id

  const getStatusStyle = (status) => {
    const value = (status || '').toLowerCase()

    if (value.includes('approved') || value.includes('completed')) {
      return 'bg-emerald-50 text-emerald-700'
    }

    if (value.includes('awaiting') || value.includes('review')) {
      return 'bg-amber-50 text-amber-700'
    }

    if (value.includes('reject') || value.includes('failed')) {
      return 'bg-red-50 text-red-700'
    }

    return 'bg-slate-100 text-slate-700'
  }

  const awaitingReview = workflows.filter(
    (item) => item.status === 'awaiting_human_approval'
  )

  const approvedWorkflows = workflows.filter(
    (item) =>
      ['approved_pending_execution', 'approved'].includes(item.status)
  )

  const reviewedApprovals = approvals.filter(
    (item) => ['approved', 'rejected'].includes(item.status)
  )

  const openWorkflow = async (workflowId) => {
    setError('')
    setSuccess('')
    setSelectedWorkflow(null)

    try {
      const result = await api.get(`/api/workflows/${workflowId}`)
      setSelectedWorkflow(result)
    } catch (err) {
      setError(err.message || 'Unable to load workflow details.')
    }
  }

  const submitDecision = async (approved) => {
    if (!selectedWorkflow) return

    if (reviewer.trim().length < 2) {
      setError('Enter the reviewer name (at least 2 characters).')
      return
    }

    const confirmed = window.confirm(
      approved
        ? 'Are you sure you want to approve this complete care plan?'
        : 'Are you sure you want to reject this complete care plan?'
    )

    if (!confirmed) return

    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const result = await api.post(
        `/api/approvals/${selectedWorkflow.workflow_id}`,
        {
          approved,
          reviewer: reviewer.trim(),
          decision_note: decisionNote.trim() || null,
        }
      )

      setSuccess(result.message || 'Review decision saved.')
      setSelectedWorkflow(null)
      setReviewer('')
      setDecisionNote('')

      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to submit review decision.')
    } finally {
      setSubmitting(false)
    }
  }

  const executeWorkflow = async (workflowId) => {
    const confirmed = window.confirm(
      'Execute this human-approved workflow? This initiates the configured coordination process. Review the workflow before proceeding.'
    )

    if (!confirmed) return

    setExecutingId(workflowId)
    setError('')
    setSuccess('')

    try {
      const result = await api.post(
        `/api/workflows/${workflowId}/execute`,
        {}
      )

      setSuccess(
        result.message ||
        'Workflow execution request completed. Check the updated workflow status.'
      )

      await loadData()
    } catch (err) {
      setError(err.message || 'Workflow execution failed.')
    } finally {
      setExecutingId(null)
    }
  }

  const getTasks = (workflow) =>
    workflow?.tasks || workflow?.care_plan?.tasks || []

  const formatDate = (value) => {
    if (!value) return 'Not recorded'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return value

    return date.toLocaleString()
  }

  return (
    <div className="space-y-7">

      {/* HEADER */}
      <div>
        <p className="text-sm text-slate-500">
          Care team governance
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Human Approvals
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review AI-generated care plans before execution.
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button
            onClick={() => setError('')}
            className="ml-auto"
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button
            onClick={() => setSuccess('')}
            className="ml-auto"
            aria-label="Dismiss success"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* METRICS */}
      <div className="grid gap-4 sm:grid-cols-3">

        <MetricCard
          title="Awaiting review"
          value={awaitingReview.length}
          description="Workflows requiring a decision"
          icon={Clock}
          color="text-amber-600"
        />

        <MetricCard
          title="Approved"
          value={approvedWorkflows.length}
          description="Awaiting controlled execution"
          icon={CheckCircle2}
          color="text-emerald-600"
        />

        <MetricCard
          title="Decisions recorded"
          value={reviewedApprovals.length}
          description="Approved or rejected records"
          icon={ClipboardCheck}
          color="text-blue-600"
        />

      </div>

      {/* SAFETY NOTICE */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-amber-700" size={23} />
          <h3 className="font-bold text-amber-900">
            Human review is mandatory
          </h3>
        </div>

        <p className="mt-2 text-sm leading-6 text-amber-900/80">
          Review every generated care task before approving a workflow.
          Approval authorizes the configured coordination process, not
          independent medical decisions. Execution is a separate action.
        </p>
      </section>

      {/* PENDING APPROVALS */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h3 className="font-bold text-slate-900">
            Pending Approval Requests
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Care plans awaiting a human decision.
          </p>
        </div>

        {loading ? (
          <LoadingState />
        ) : awaitingReview.length === 0 ? (
          <EmptyState message="No pending approvals" />
        ) : (
          <div className="divide-y divide-slate-100">
            {awaitingReview.map((workflow) => (
              <div
                key={getWorkflowId(workflow)}
                className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800">
                    Care Plan Review
                  </p>

                  <p className="mt-1 break-all text-xs text-slate-500">
                    Workflow: {getWorkflowId(workflow)}
                  </p>

                  <p className="mt-1 break-all text-xs text-slate-500">
                    Patient: {workflow.patient_id}
                  </p>

                  <span className="mt-3 inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Awaiting human approval
                  </span>
                </div>

                <button
                  onClick={() => openWorkflow(getWorkflowId(workflow))}
                  className="flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  <Eye size={16} />
                  Review care plan
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* APPROVED WORKFLOWS */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h3 className="font-bold text-slate-900">
            Approved Workflows
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Approved workflows awaiting execution.
          </p>
        </div>

        {loading ? (
          <LoadingState />
        ) : approvedWorkflows.length === 0 ? (
          <EmptyState message="No approved workflows awaiting execution." />
        ) : (
          <div className="divide-y divide-slate-100">
            {approvedWorkflows.map((workflow) => {
              const workflowId = getWorkflowId(workflow)

              return (
                <div
                  key={workflowId}
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800">
                      Approved Care Plan
                    </p>

                    <p className="mt-1 break-all text-xs text-slate-500">
                      {workflowId}
                    </p>

                    <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(workflow.status)}`}>
                      {workflow.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openWorkflow(workflowId)}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Eye size={16} />
                      View
                    </button>

                    <button
                      onClick={() => executeWorkflow(workflowId)}
                      disabled={executingId !== null}
                      className="flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                    >
                      {executingId === workflowId ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Play size={16} />
                      )}
                      {executingId === workflowId ? 'Executing...' : 'Execute'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* APPROVAL HISTORY */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h3 className="font-bold text-slate-900">
            Approval History
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Previously recorded review decisions.
          </p>
        </div>

        {loading ? (
          <LoadingState />
        ) : approvals.length === 0 ? (
          <EmptyState message="No approval records available." />
        ) : (
          <div className="divide-y divide-slate-100">
            {approvals.map((approval) => (
              <div
                key={approval.id}
                className="flex flex-wrap items-center justify-between gap-3 p-5"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-800">
                    {approval.requested_action}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <UserRound size={13} />
                    Reviewer: {approval.reviewed_by || 'Not recorded'}
                  </p>

                  <p className="mt-1 break-all text-xs text-slate-400">
                    Workflow: {approval.workflow_id}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Reviewed: {formatDate(approval.reviewed_at)}
                  </p>

                  {approval.decision_note && (
                    <p className="mt-2 text-sm text-slate-500">
                      Note: {approval.decision_note}
                    </p>
                  )}
                </div>

                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(approval.status)}`}>
                  {approval.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* WORKFLOW REVIEW MODAL */}
      {selectedWorkflow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Review Care Plan
                </h3>

                <p className="mt-1 break-all text-xs text-slate-500">
                  {selectedWorkflow.workflow_id}
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedWorkflow(null)
                  setReviewer('')
                  setDecisionNote('')
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close review"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">

              {/* WORKFLOW INFORMATION */}
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoCard
                  label="Patient ID"
                  value={selectedWorkflow.patient_id}
                />

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Workflow status
                  </p>

                  <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(selectedWorkflow.status)}`}>
                    {selectedWorkflow.status}
                  </span>
                </div>
              </div>


                {/* DISCHARGE INFORMATION */}
                {selectedWorkflow.discharge_data && (
                <div className="rounded-xl border border-slate-200 p-4">
                    <h4 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
                    <FileText size={17} />
                    Discharge Information
                    </h4>

                    <div className="space-y-4 text-sm">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Patient Name
                        </p>
                        <p className="mt-1 font-medium text-slate-800">
                        {selectedWorkflow.discharge_data.patient_name || 'Not provided'}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Discharge Date
                        </p>
                        <p className="mt-1 font-medium text-slate-800">
                        {selectedWorkflow.discharge_data.discharge_date || 'Not provided'}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Diagnosis
                        </p>
                        <p className="mt-1 text-slate-700">
                        {selectedWorkflow.discharge_data.diagnosis_as_written || 'Not provided'}
                        </p>
                    </div>

                    {[
                        {
                        title: 'Medication Instructions',
                        field: 'medications_as_written',
                        },
                        {
                        title: 'Follow-up Instructions',
                        field: 'follow_up_instructions_as_written',
                        },
                        {
                        title: 'Pending Tests',
                        field: 'pending_tests_as_written',
                        },
                        {
                        title: 'Precautions',
                        field: 'precautions_as_written',
                        },
                    ].map((section) => {
                        const items = selectedWorkflow.discharge_data[section.field]

                        return (
                        <div key={section.field}>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                            {section.title}
                            </p>

                            {Array.isArray(items) && items.length > 0 ? (
                            <ul className="list-disc space-y-1 pl-5 text-slate-700">
                                {items.map((item, index) => (
                                <li key={index}>{item}</li>
                                ))}
                            </ul>
                            ) : (
                            <p className="text-slate-400">Not provided</p>
                            )}
                        </div>
                        )
                    })}
                    </div>
                </div>
                )}

              {/* GENERATED TASKS */}
              <div>
                <h4 className="mb-3 font-bold text-slate-800">
                  Generated Tasks ({getTasks(selectedWorkflow).length})
                </h4>

                {getTasks(selectedWorkflow).length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    No tasks are available for this workflow.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {getTasks(selectedWorkflow).map((task, index) => (
                      <div
                        key={task.id || task.task_id || index}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <p className="font-semibold text-slate-800">
                            {task.title || task.task_title || 'Untitled task'}
                          </p>

                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(task.status)}`}>
                            {task.status || 'Not specified'}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <ClipboardCheck size={14} />
                            {task.type || task.task_type || 'General task'}
                          </span>

                          <span className="flex items-center gap-1">
                            <AlertCircle size={14} />
                            {task.priority || 'medium'} priority
                          </span>

                          <span className="flex items-center gap-1">
                            <CalendarDays size={14} />
                            {task.due_date || 'No due date'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* REVIEW DECISION */}
              {selectedWorkflow.status === 'awaiting_human_approval' && (
                <>
                  <div className="border-t border-slate-100 pt-5">
                    <h4 className="mb-4 font-bold text-slate-800">
                      Reviewer Decision
                    </h4>

                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Reviewer Name
                    </label>

                    <input
                      value={reviewer}
                      onChange={(e) => setReviewer(e.target.value)}
                      placeholder="Enter reviewer name"
                      disabled={submitting}
                      className="mb-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
                    />

                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Decision Note (Optional)
                    </label>

                    <textarea
                      value={decisionNote}
                      onChange={(e) => setDecisionNote(e.target.value)}
                      placeholder="Add review comments..."
                      rows={3}
                      disabled={submitting}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => submitDecision(false)}
                      disabled={submitting}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={18} />
                      Reject Care Plan
                    </button>

                    <button
                      onClick={() => submitDecision(true)}
                      disabled={submitting}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                    >
                      {submitting ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={18} />
                      )}
                      {submitting ? 'Saving...' : 'Approve Care Plan'}
                    </button>
                  </div>
                </>
              )}

              {selectedWorkflow.status !== 'awaiting_human_approval' && (
                <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                  This workflow has already been reviewed. A new approval
                  decision cannot be submitted.
                </p>
              )}

              <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Approval applies to the complete care plan and all its
                associated tasks. Review each task before making a decision.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

function MetricCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <Icon className={color} size={21} />
      </div>

      <p className="mt-3 text-3xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </div>
  )
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-all text-sm font-semibold text-slate-800">
        {value || 'Not available'}
      </p>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="flex justify-center py-12 text-slate-500">
      <Loader2 className="animate-spin" />
    </div>
  )
}

function EmptyState({ message }) {
  return (
    <div className="py-12 text-center">
      <ClipboardCheck size={34} className="mx-auto text-slate-300" />
      <p className="mt-3 font-semibold text-slate-700">{message}</p>
      <p className="mt-1 text-sm text-slate-400">
        New records will appear here when available.
      </p>
    </div>
  )
}
