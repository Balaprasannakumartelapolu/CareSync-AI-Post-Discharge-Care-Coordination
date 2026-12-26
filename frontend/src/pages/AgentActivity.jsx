
import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Bot,
  CheckCircle2,
  Clock3,
  AlertCircle,
  RefreshCw,
  Search,
  ChevronDown,
  ChevronUp,
  Workflow,
  Wrench,
  ShieldCheck,
  ClipboardList,
} from 'lucide-react'
import { api } from '../services/api'

const formatDate = (value) => {
  if (!value) return 'Date unavailable'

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

const getStatusStyle = (status) => {
  const normalized = (status || '').toLowerCase()

  if (['completed', 'success', 'successful'].includes(normalized)) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }

  if (['failed', 'error', 'rejected'].includes(normalized)) {
    return 'border-red-200 bg-red-50 text-red-700'
  }

  if (
    normalized.includes('pending') ||
    normalized.includes('review') ||
    normalized.includes('awaiting')
  ) {
    return 'border-amber-200 bg-amber-50 text-amber-700'
  }

  return 'border-sky-100 bg-sky-50 text-slate-700'
}

const formatJson = (value) => {
  if (value === null || value === undefined) return 'No tool result recorded'

  if (typeof value === 'string') {
    try {
      return JSON.stringify(JSON.parse(value), null, 2)
    } catch {
      return value
    }
  }

  return JSON.stringify(value, null, 2)
}

export default function AgentActivity() {
  const [activities, setActivities] = useState([])
  const [workflows, setWorkflows] = useState([])
  const [workflowFilter, setWorkflowFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [activityData, workflowData] = await Promise.all([
        api.get('/api/agent-activity/'),
        api.get('/api/workflows/'),
      ])

      setActivities(Array.isArray(activityData) ? activityData : [])

      const workflowList = Array.isArray(workflowData)
        ? workflowData
        : workflowData?.workflows || []

      setWorkflows(workflowList)
    } catch (err) {
      setError(err.message || 'Unable to load agent activity.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const filteredActivities = useMemo(() => {
    let result = [...activities]

    if (workflowFilter !== 'all') {
      result = result.filter(
        (item) => item.workflow_id === workflowFilter
      )
    }

    const query = search.toLowerCase().trim()

    if (query) {
      result = result.filter((item) =>
        [
          item.agent_name,
          item.action,
          item.details,
          item.status,
          item.tool_name,
          item.workflow_id,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(query)
      )
    }

    return result
  }, [activities, workflowFilter, search])

  const completedCount = filteredActivities.filter((item) =>
    ['completed', 'success', 'successful'].includes(
      (item.status || '').toLowerCase()
    )
  ).length

  const failedCount = filteredActivities.filter((item) =>
    ['failed', 'error', 'rejected'].includes(
      (item.status || '').toLowerCase()
    )
  ).length

  const otherCount = filteredActivities.length - completedCount - failedCount

  const handleWorkflowChange = async (value) => {
    setWorkflowFilter(value)
    setExpandedId(null)

    if (value === 'all') return

    setLoading(true)
    setError('')

    try {
      const data = await api.get(`/api/agent-activity/${value}`)
      setActivities((current) => {
        const otherLogs = current.filter(
          (item) => item.workflow_id !== value
        )

        const workflowLogs = Array.isArray(data)
          ? data.map((item) => ({
              ...item,
              workflow_id: value,
            }))
          : []

        return [...otherLogs, ...workflowLogs]
      })
    } catch (err) {
      setError(err.message || 'Unable to load workflow activity.')
    } finally {
      setLoading(false)
    }
  }

  const workflowLabel = (id) => {
    const workflow = workflows.find(
      (item) => item.workflow_id === id
    )

    return workflow?.status || 'Care workflow'
  }

  return (
    <div className="space-y-6 text-slate-800">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Intelligence</span>
            <span>/</span>
            <span>Agent Activity</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Agent Activity
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor autonomous agent actions, tool executions, and workflow activity.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Agent Activities"
          value={filteredActivities.length}
          detail="Recorded execution logs"
          icon={Activity}
          color="blue"
        />

        <MetricCard
          label="Successful Activities"
          value={completedCount}
          detail="Recorded as completed"
          icon={CheckCircle2}
          color="emerald"
        />

        <MetricCard
          label="Failed Activities"
          value={failedCount}
          detail="Recorded failures"
          icon={AlertCircle}
          color="red"
        />

        <MetricCard
          label="Other Statuses"
          value={otherCount}
          detail="Pending, review, or other"
          icon={Clock3}
          color="amber"
        />
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-cyan-50 p-2 text-cyan-700">
            <Workflow size={17} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Activity Filters
            </h2>
            <p className="text-xs text-slate-500">
              Filter execution records by workflow or keyword.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Care Workflow
            </label>

            <select
              value={workflowFilter}
              onChange={(event) => handleWorkflowChange(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            >
              <option value="all">All workflows</option>

              {workflows.map((workflow) => (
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
              Search Activities
            </label>

            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search agents, actions, tools..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Activity timeline */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Execution History
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Detailed audit trail of recorded agent actions.
            </p>
          </div>

          <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600">
            {filteredActivities.length} records
          </span>
        </div>

        {loading ? (
          <EmptyState message="Loading agent execution history..." />
        ) : filteredActivities.length === 0 ? (
          <EmptyState message="No agent activities found for this filter." />
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredActivities.map((item) => {
              const isExpanded = expandedId === item.id

              return (
                <div key={item.id} className="px-5 py-4">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="rounded-lg bg-cyan-50 p-2.5 text-cyan-700">
                        <Bot size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">
                            {item.agent_name || 'Agent'}
                          </h3>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${getStatusStyle(item.status)}`}
                          >
                            {item.status || 'Unknown'}
                          </span>
                        </div>

                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {item.action || 'Action not specified'}
                        </p>

                        {item.details && (
                          <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                            {item.details}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 size={13} />
                            {formatDate(item.created_at)}
                          </span>

                          {item.tool_name && (
                            <span className="inline-flex items-center gap-1">
                              <Wrench size={13} />
                              {item.tool_name}
                            </span>
                          )}

                          {item.workflow_id && (
                            <span className="inline-flex items-center gap-1">
                              <Workflow size={13} />
                              {workflowLabel(item.workflow_id)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        setExpandedId(isExpanded ? null : item.id)
                      }
                      className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      {isExpanded ? 'Hide details' : 'View details'}
                      {isExpanded ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 space-y-3 rounded-lg border border-slate-200 bg-sky-50/60 p-4">
                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Activity ID
                        </p>
                        <p className="break-all text-xs text-slate-700">
                          {item.id}
                        </p>
                      </div>

                      {item.workflow_id && (
                        <div>
                          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Workflow ID
                          </p>
                          <p className="break-all text-xs text-slate-700">
                            {item.workflow_id}
                          </p>
                        </div>
                      )}

                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Agent Details
                        </p>
                        <p className="whitespace-pre-wrap break-words text-xs leading-5 text-slate-700">
                          {item.details || 'No additional details recorded.'}
                        </p>
                      </div>

                      {item.tool_name && (
                        <div>
                          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Tool Executed
                          </p>
                          <p className="text-xs text-slate-700">
                            {item.tool_name}
                          </p>
                        </div>
                      )}

                      <div>
                        <div className="mb-2 flex items-center gap-2">
                          <Wrench size={14} className="text-teal-700" />
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Tool Execution Result
                          </p>
                        </div>

                        {item.tool_result !== undefined &&
                        item.tool_result !== null ? (
                          <pre className="max-h-80 overflow-auto rounded-lg border border-slate-200 bg-white p-3 text-xs leading-5 text-slate-700">
                            {formatJson(item.tool_result)}
                          </pre>
                        ) : (
                          <p className="text-xs text-slate-500">
                            No tool result was recorded for this activity.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        <div className="border-t border-slate-100 bg-sky-50/50 px-5 py-3">
          <p className="text-xs text-slate-500">
            Displaying {filteredActivities.length} activity record(s).
          </p>
        </div>
      </section>

      {/* Audit notice */}
      <div className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/60 p-4">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-teal-700" />
        <div>
          <h3 className="text-sm font-semibold text-teal-900">
            Agent Audit and Transparency
          </h3>
          <p className="mt-1 text-xs leading-5 text-teal-800">
            Agent activities are retrieved from the application's persisted
            execution logs. These records provide visibility into recorded
            actions and tool results. They do not independently verify that
            an external action occurred.
          </p>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ label, value, detail, icon: Icon, color }) {
  const colors = {
    blue: 'bg-sky-50 text-sky-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
    amber: 'bg-amber-50 text-amber-700',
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
