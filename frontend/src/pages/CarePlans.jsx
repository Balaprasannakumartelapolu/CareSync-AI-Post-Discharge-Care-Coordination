import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity, AlertCircle, ArrowUpRight, CalendarDays, CheckCircle2,
  ClipboardCheck, ClipboardList, Clock3, Eye, Filter, Loader2,
  RefreshCw, Search, ShieldCheck, Sparkles, UserRound, X, Zap
} from 'lucide-react'
import { api } from '../services/api'

const statusLabel = (value) => String(value || 'unknown').replaceAll('_', ' ')
const statusStyle = (status) => {
  const value = String(status || '').toLowerCase()
  if (value.includes('completed') || value.includes('verified') || value.includes('tracked')) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }
  if (value.includes('progress')) return 'border-blue-200 bg-blue-50 text-blue-700'
  if (value.includes('reject') || value.includes('failed')) return 'border-red-200 bg-red-50 text-red-700'
  if (value.includes('pending') || value.includes('awaiting') || value.includes('review')) {
    return 'border-amber-200 bg-amber-50 text-amber-700'
  }
  return 'border-slate-200 bg-slate-100 text-slate-600'
}
const priorityStyle = (priority) => {
  const value = String(priority || '').toLowerCase()
  if (value === 'urgent' || value === 'high') return 'border-red-200 bg-red-50 text-red-700'
  if (value === 'medium' || value === 'normal') return 'border-amber-200 bg-amber-50 text-amber-700'
  return 'border-slate-200 bg-slate-50 text-slate-600'
}
const taskType = (task) => task.type || task.task_type || 'General'
const isCompleted = (task) => String(task.status || '').toLowerCase().includes('completed')
const isRejected = (task) => String(task.status || '').toLowerCase().includes('reject')

function MetricCard({ label, value, helper, icon: Icon, tone }) {
  const tones = {
    teal: 'bg-teal-50 text-teal-700',
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    green: 'bg-emerald-50 text-emerald-700'
  }
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <span className={`rounded-xl p-2.5 ${tones[tone]}`}><Icon size={18} /></span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{helper}</p>
    </div>
  )
}

export default function CarePlans() {
  const [tasks, setTasks] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [selectedTask, setSelectedTask] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [taskData, patientData] = await Promise.all([
        api.get('/api/tasks/'),
        api.get('/api/patients/')
      ])
      setTasks(Array.isArray(taskData) ? taskData : [])
      setPatients(Array.isArray(patientData) ? patientData : [])
    } catch (err) {
      setError(err.message || 'Unable to load care plans.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const patientNames = useMemo(
    () => Object.fromEntries(patients.map((patient) => [String(patient.id), patient.name])),
    [patients]
  )
  const getPatientName = (patientId) => patientNames[String(patientId)] || 'Unknown patient'

  const updateStatus = async (task, status) => {
    if (!['pending', 'in_progress', 'rejected'].includes(status)) return
    setUpdating(task.id)
    setError('')
    setSuccess('')
    try {
      const result = await api.patch(
        `/api/tasks/${task.id}/status?status=${encodeURIComponent(status)}`,
        {}
      )
      const updatedStatus = result.status || status
      setTasks((previous) => previous.map((item) =>
        item.id === task.id ? { ...item, status: updatedStatus } : item
      ))
      setSelectedTask((previous) =>
        previous?.id === task.id ? { ...previous, status: updatedStatus } : previous
      )
      setSuccess(result.message || 'Task status updated.')
    } catch (err) {
      setError(err.message || 'Unable to update task status.')
    } finally {
      setUpdating('')
    }
  }

  const statusOptions = useMemo(
    () => [...new Set(tasks.map((task) => task.status).filter(Boolean))].sort(),
    [tasks]
  )
  const typeOptions = useMemo(
    () => [...new Set(tasks.map(taskType).filter(Boolean))].sort(),
    [tasks]
  )
  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    return tasks.filter((task) => {
      const matchesSearch = [
        task.title, task.description, taskType(task), task.patient_id,
        getPatientName(task.patient_id)
      ].some((value) => String(value || '').toLowerCase().includes(query))
      return matchesSearch &&
        (statusFilter === 'all' || task.status === statusFilter) &&
        (typeFilter === 'all' || taskType(task) === typeFilter) &&
        (priorityFilter === 'all' || String(task.priority || 'normal').toLowerCase() === priorityFilter)
    })
  }, [tasks, search, statusFilter, typeFilter, priorityFilter, patientNames])

  const completedCount = tasks.filter(isCompleted).length
  const rejectedCount = tasks.filter(isRejected).length
  const inProgressCount = tasks.filter((task) => String(task.status || '').toLowerCase().includes('progress')).length
  const pendingCount = tasks.length - completedCount - rejectedCount
  const completionRate = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0

  return (
    <div className="space-y-6 pb-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-teal-800">
            <Sparkles size={12} /> Care coordination workspace
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Care Plans</h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
            Track AI-generated care tasks, coordinate follow-ups and monitor progress across patient workflows.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-teal-200 hover:bg-teal-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh data
        </button>
      </section>

      {error && <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><AlertCircle size={18} className="mt-0.5 shrink-0" />{error}</div>}
      {success && <div role="status" className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><CheckCircle2 size={18} className="mt-0.5 shrink-0" />{success}</div>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total care tasks" value={loading ? '—' : tasks.length} helper="Tasks recorded by CareSync" icon={ClipboardList} tone="teal" />
        <MetricCard label="Awaiting attention" value={loading ? '—' : pendingCount} helper="Pending, review or awaiting action" icon={Clock3} tone="amber" />
        <MetricCard label="In progress" value={loading ? '—' : inProgressCount} helper="Currently being coordinated" icon={Activity} tone="blue" />
        <MetricCard label="Completed" value={loading ? '—' : completedCount} helper={`${completionRate}% of all recorded tasks`} icon={CheckCircle2} tone="green" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.6fr)]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-teal-700">Care delivery progress</p>
              <h3 className="mt-1 text-base font-bold text-slate-900">Task completion overview</h3>
            </div>
            <span className="text-2xl font-bold text-slate-900">{loading ? '—' : `${completionRate}%`}</span>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-400 transition-all" style={{ width: `${completionRate}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> {completedCount} completed</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500" /> {inProgressCount} in progress</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" /> {pendingCount} awaiting attention</span>
          </div>
        </div>
        <div className="rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-5">
          <div className="flex items-center gap-2 text-teal-800"><ShieldCheck size={18} /><h3 className="text-sm font-bold">Human oversight</h3></div>
          <p className="mt-2 text-xs leading-5 text-teal-900/75">
            AI-generated tasks are coordination suggestions. Consequential care actions require review and approval by an authorized healthcare professional.
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white/80 px-2.5 py-1 text-[10px] font-semibold text-teal-800">
            <Zap size={11} /> Human-reviewed workflow
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-teal-700">Task management</p>
              <h3 className="mt-1 text-base font-bold text-slate-900">Care task directory</h3>
              <p className="mt-1 text-xs text-slate-500">Search, filter and inspect tasks generated from discharge workflows.</p>
            </div>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">{filteredTasks.length} of {tasks.length} tasks</span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_repeat(3,minmax(145px,180px))]">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks or patients..."
                aria-label="Search care tasks"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-50"
              />
            </div>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-600">
              <option value="all">All statuses</option>
              {statusOptions.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
            </select>
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Filter by task type" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-600">
              <option value="all">All task types</option>
              {typeOptions.map((type) => <option key={type} value={type}>{statusLabel(type)}</option>)}
            </select>
            <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} aria-label="Filter by priority" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-600">
              <option value="all">All priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500"><Loader2 size={18} className="animate-spin" /> Loading care tasks...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><ClipboardList size={24} /></span>
            <p className="mt-3 text-sm font-semibold text-slate-800">No matching care tasks</p>
            <p className="mt-1 text-xs text-slate-500">Try adjusting your filters or generate a workflow from Discharge Analysis.</p>
            {(search || statusFilter !== 'all' || typeFilter !== 'all' || priorityFilter !== 'all') && (
              <button type="button" onClick={() => { setSearch(''); setStatusFilter('all'); setTypeFilter('all'); setPriorityFilter('all') }} className="mt-3 text-xs font-bold text-teal-700 hover:text-teal-900">Clear all filters</button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50/80">
                <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Care task</th>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Priority</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="transition hover:bg-slate-50/70">
                    <td className="max-w-[300px] px-5 py-4">
                      <p className="truncate text-sm font-semibold text-slate-800">{task.title || 'Untitled care task'}</p>
                      <p className="mt-1 text-[10px] text-slate-400">{String(task.id || '').slice(0, 15)}{task.id ? '…' : ''}</p>
                    </td>
                    <td className="px-5 py-4"><p className="text-xs font-medium text-slate-700">{getPatientName(task.patient_id)}</p></td>
                    <td className="px-5 py-4"><span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{statusLabel(taskType(task))}</span></td>
                    <td className="px-5 py-4"><span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${priorityStyle(task.priority)}`}>{task.priority || 'normal'}</span></td>
                    <td className="px-5 py-4"><span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyle(task.status)}`}>{statusLabel(task.status)}</span></td>
                    <td className="px-5 py-4 text-right">
                      <button type="button" onClick={() => setSelectedTask(task)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-teal-700 transition hover:bg-teal-50">
                        <Eye size={14} /> View details <ArrowUpRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-slate-100 px-5 py-3.5 text-[11px] text-slate-400">Showing {filteredTasks.length} of {tasks.length} recorded tasks</div>
      </section>

      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedTask(null) }}>
          <div role="dialog" aria-modal="true" aria-labelledby="care-task-dialog-title" className="max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-950 px-5 py-4 text-white sm:px-6">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-teal-300">Care coordination record</p>
                <h3 id="care-task-dialog-title" className="mt-1 text-lg font-bold">Care task details</h3>
                <p className="mt-1 truncate text-[10px] text-slate-300">{selectedTask.id}</p>
              </div>
              <button type="button" onClick={() => setSelectedTask(null)} aria-label="Close details" className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"><X size={19} /></button>
            </div>
            <div className="max-h-[calc(92vh-76px)] space-y-5 overflow-y-auto p-5 sm:p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${priorityStyle(selectedTask.priority)}`}>{selectedTask.priority || 'normal'} priority</span>
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyle(selectedTask.status)}`}>{statusLabel(selectedTask.status)}</span>
                </div>
                <h4 className="mt-3 text-base font-bold text-slate-900">{selectedTask.title || 'Untitled care task'}</h4>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{selectedTask.description || 'No additional description was supplied.'}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Patient</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{getPatientName(selectedTask.patient_id)}</p>
                  <p className="mt-1 break-all text-[10px] text-slate-400">{selectedTask.patient_id}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Task type</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{statusLabel(taskType(selectedTask))}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Due date</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800"><CalendarDays size={14} /> {selectedTask.due_date || 'Not specified'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Approval requirement</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{selectedTask.approval_required === false ? 'Not flagged' : 'Human review required'}</p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-2 text-amber-900"><ShieldCheck size={16} /><p className="text-xs font-bold">Human oversight</p></div>
                <p className="mt-1.5 text-xs leading-5 text-amber-900/80">Changing coordination status does not constitute clinical approval or completion verification. Follow your organization's review process.</p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">Update coordination status</label>
                <div className="grid gap-2 sm:grid-cols-3">
                  <button type="button" onClick={() => updateStatus(selectedTask, 'pending')} disabled={!!updating || selectedTask.status === 'pending'} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40">Mark pending</button>
                  <button type="button" onClick={() => updateStatus(selectedTask, 'in_progress')} disabled={!!updating || selectedTask.status === 'in_progress'} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-40">
                    {updating === selectedTask.id ? <Loader2 size={14} className="animate-spin" /> : <Activity size={14} />} Mark in progress
                  </button>
                  <button type="button" onClick={() => updateStatus(selectedTask, 'rejected')} disabled={!!updating || selectedTask.status === 'rejected'} className="rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-40">Reject task</button>
                </div>
                <p className="mt-2 text-[10px] leading-5 text-slate-400">Completion remains controlled by the backend verification and approval workflow.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
