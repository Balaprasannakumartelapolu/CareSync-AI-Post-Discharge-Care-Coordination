
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Users,
  ClipboardList,
  Bot,
  TrendingUp
} from "lucide-react";
import { api } from "../services/api";

export default function DepartmentHeadDashboard({ user, onLogout }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const department = user?.department_name || "Cardiology";

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await api.get(
        `/api/departments/${encodeURIComponent(department)}/overview`
      );

      setData(result);
    } catch (err) {
      setError(err.message || "Unable to load department data.");
    } finally {
      setLoading(false);
    }
  }, [department]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const coordination = data?.coordination;
  const escalations = data?.escalations;
  const performance = data?.performance;

  const cards = [
    {
      label: "Total Patients",
      value: data?.total_patients ?? 0,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      label: "Open Tasks",
      value: coordination?.total_open_tasks ?? 0,
      icon: ClipboardList,
      color: "text-indigo-600",
      bg: "bg-indigo-50"
    },
    {
      label: "Overdue Tasks",
      value: escalations?.escalation_count ?? 0,
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50"
    },
    {
      label: "Completion Rate",
      value: `${performance?.completion_rate ?? 0}%`,
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <Activity size={23} />
            </div>
            <div>
              <h1 className="text-lg font-bold">CareSync Medical</h1>
              <p className="text-xs text-slate-500">
                Department Intelligence Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">
                {user?.email || "Department Head"}
              </p>
              <p className="text-xs text-slate-500">
                Department Head
              </p>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8">
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-600">
              Department Overview
            </p>
            <h2 className="mt-1 text-2xl font-bold md:text-3xl">
              {department}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Monitor patient coordination, care tasks and agent activity.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </section>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && !data ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <RefreshCw className="mx-auto animate-spin text-blue-600" size={28} />
            <p className="mt-3 text-sm text-slate-500">
              Loading department intelligence...
            </p>
          </div>
        ) : (
          <>
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-500">{card.label}</p>
                        <p className="mt-2 text-3xl font-bold">
                          {card.value}
                        </p>
                      </div>
                      <div className={`rounded-xl p-3 ${card.bg} ${card.color}`}>
                        <Icon size={23} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-2">
                  <Building2 className="text-blue-600" size={20} />
                  <h3 className="font-bold">Department Workload</h3>
                </div>

                <div className="mt-5 space-y-4">
                  {Object.entries(
                    coordination?.workload_by_type || {}
                  ).length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No open tasks are currently assigned to this department.
                    </p>
                  ) : (
                    Object.entries(
                      coordination.workload_by_type
                    ).map(([type, count]) => (
                      <div key={type}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="capitalize text-slate-600">
                            {type.replaceAll("_", " ")}
                          </span>
                          <span className="font-semibold">{count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{
                              width: `${
                                coordination.total_open_tasks
                                  ? (count / coordination.total_open_tasks) * 100
                                  : 0
                              }%`
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-2">
                  <Bot className="text-indigo-600" size={21} />
                  <h3 className="font-bold">AI Agent Recommendations</h3>
                </div>

                <div className="mt-5 space-y-3">
                  {(coordination?.recommendations || []).map((item, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold capitalize">
                          {item.type.replaceAll("_", " ")}
                        </p>
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                          {item.priority}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">
                        {item.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="text-red-600" size={20} />
                  <h3 className="font-bold">Escalation Center</h3>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Tasks flagged for department-head review.
                </p>

                <div className="mt-4 space-y-3">
                  {(escalations?.escalations || []).length === 0 ? (
                    <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
                      No tasks currently require escalation.
                    </p>
                  ) : (
                    escalations.escalations.map((item, index) => (
                      <div
                        key={`${item.task_id || "task"}-${index}`}
                        className="rounded-xl border border-red-100 bg-red-50/50 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">
                              {item.task_title}
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              {item.reason}
                            </p>
                            <p className="mt-2 text-xs text-slate-500">
                              {item.recommended_action}
                            </p>
                          </div>
                          <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
                            {item.severity}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="text-emerald-600" size={20} />
                  <h3 className="font-bold">Department Performance</h3>
                </div>

                <div className="mt-6">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-sm text-slate-500">
                        Task completion rate
                      </p>
                      <p className="mt-2 text-4xl font-bold">
                        {performance?.completion_rate ?? 0}%
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">
                      {performance?.performance_status || "No Data"}
                    </span>
                  </div>

                  <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${Math.min(
                          100,
                          performance?.completion_rate ?? 0
                        )}%`
                      }}
                    />
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <CheckCircle2 className="text-emerald-600" size={20} />
                    <p className="mt-2 text-2xl font-bold">
                      {performance?.completed_tasks ?? 0}
                    </p>
                    <p className="text-xs text-slate-500">Completed</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <Clock3 className="text-amber-600" size={20} />
                    <p className="mt-2 text-2xl font-bold">
                      {performance?.pending_tasks ?? 0}
                    </p>
                    <p className="text-xs text-slate-500">Pending</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <Activity className="text-blue-600" size={20} />
                <h3 className="font-bold">Agent Intelligence Summary</h3>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                  {
                    name: "Department Coordination Agent",
                    detail: "Analyzes department workload and priorities."
                  },
                  {
                    name: "Escalation Agent",
                    detail: "Identifies overdue and high-priority tasks."
                  },
                  {
                    name: "Department Performance Agent",
                    detail: "Calculates completion and workload metrics."
                  }
                ].map((agent) => (
                  <div
                    key={agent.name}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <Bot className="text-indigo-600" size={21} />
                      <span className="text-xs font-medium text-emerald-700">
                        Connected
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-semibold">
                      {agent.name}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {agent.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
