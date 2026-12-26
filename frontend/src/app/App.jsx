
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import Dashboard from '../pages/Dashboard'
import Patients from '../pages/Patients'
import DischargeAnalysis from '../pages/DischargeAnalysis'
import HumanApprovals from '../pages/HumanApprovals'
import CarePlans from '../pages/CarePlans'
import Appointments from '../pages/Appointments'
import Medications from '../pages/Medications'
import Diagnostics from '../pages/Diagnostics'
import Reminders from '../pages/Reminders'
import AgentActivity from '../pages/AgentActivity'
import Reports from '../pages/Reports'

import { api, API_BASE_URL, getAuthToken, clearAuthToken } from '../services/api'
import Login from '../pages/Login'
import PublicHome from '../pages/PublicHome'
import DepartmentHeadDashboard from '../pages/DepartmentHeadDashboard'

import {
  Activity,
  Bell,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileText,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  Menu,
  Pill,
  Search,
  ShieldCheck,
  Users,
  X,
  Stethoscope,
  ChartNoAxesCombined,
  Settings,
  CheckCircle2,
  AlertCircle,
  Server,
  ArrowRight,
  Command,
  RefreshCw,
  Info,
} from 'lucide-react'

const navigation = [
  {
    section: 'WORKSPACE',
    items: [
      { label: 'Overview', icon: LayoutDashboard },
      { label: 'Patients', icon: Users },
      { label: 'Discharge Analysis', icon: FileText },
      { label: 'Care Plans', icon: ClipboardList },
      { label: 'Human Approvals', icon: ShieldCheck },
    ],
  },
  {
    section: 'CARE COORDINATION',
    items: [
      { label: 'Appointments', icon: CalendarDays },
      { label: 'Medications', icon: Pill },
      { label: 'Diagnostics', icon: FlaskConical },
      { label: 'Reminders', icon: Bell },
    ],
  },
  {
    section: 'INTELLIGENCE',
    items: [
      { label: 'Agent Activity', icon: Activity },
      { label: 'Reports', icon: ChartNoAxesCombined },
    ],
  },
]

const allPages = navigation.flatMap((group) => group.items)

function HospitalApp({ user, onLogout }) {
  const [activePage, setActivePage] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Interactive header states
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Backend health state
  const [backendStatus, setBackendStatus] = useState('checking')
  const [backendMessage, setBackendMessage] = useState('Checking connection...')
  const [checkingBackend, setCheckingBackend] = useState(false)

  const searchRef = useRef(null)
  const searchContainerRef = useRef(null)
  const notificationRef = useRef(null)

  const pageDescriptions = {
    Overview: 'Monitor your post-discharge care operations.',
    Patients: 'Manage patient profiles and care journeys.',
    'Discharge Analysis': 'Analyze discharge summaries using AI.',
    'Care Plans': 'Review and coordinate generated care plans.',
    'Human Approvals': 'Review actions requiring human authorization.',
    Appointments: 'Coordinate follow-up appointments.',
    Medications: 'Check pharmacy availability and medication access.',
    Diagnostics: 'Track diagnostic tests and their progress.',
    Reminders: 'Monitor follow-ups, reminders and escalations.',
    'Agent Activity': 'Monitor autonomous agent operations.',
    Reports: 'Review patient-care performance and outcomes.',
  }

  const navigateTo = (page) => {
    setActivePage(page)
    setSidebarOpen(false)
    setSearchOpen(false)
    setNotificationOpen(false)
    setSearchQuery('')
  }

  // Actual backend health check using the existing API configuration
  const checkBackend = useCallback(async () => {
    setCheckingBackend(true)
    setBackendStatus('checking')
    setBackendMessage('Checking backend connection...')

    try {
      const response = await api.get('/health')

      if (response?.status === 'healthy') {
        setBackendStatus('connected')
        setBackendMessage('Backend connected successfully')
      } else {
        setBackendStatus('connected')
        setBackendMessage('Backend responded to the health check')
      }
    } catch (error) {
      setBackendStatus('disconnected')
      setBackendMessage(
        error.message || 'Unable to connect to the backend'
      )
    } finally {
      setCheckingBackend(false)
    }
  }, [])

  useEffect(() => {
    checkBackend()
  }, [checkBackend])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setSearchOpen(false)
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  // Keyboard shortcut: "/" focuses workspace search
  useEffect(() => {
    const handleShortcut = (event) => {
      const target = event.target
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable

      if (event.key === '/' && !isTyping) {
        event.preventDefault()
        searchRef.current?.focus()
        setSearchOpen(true)
      }

      if (event.key === 'Escape') {
        setSearchOpen(false)
        setNotificationOpen(false)
        setSettingsOpen(false)
      }
    }

    window.addEventListener('keydown', handleShortcut)

    return () => {
      window.removeEventListener('keydown', handleShortcut)
    }
  }, [])

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    if (!query) return allPages

    return allPages.filter((page) =>
      page.label.toLowerCase().includes(query)
    )
  }, [searchQuery])

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Enter' && searchResults.length > 0) {
      navigateTo(searchResults[0].label)
    }

    if (event.key === 'Escape') {
      setSearchOpen(false)
    }
  }

  const backendIndicator = {
    connected: {
      dot: 'bg-emerald-500',
      text: 'Connected',
      color: 'text-emerald-700',
      background: 'bg-emerald-50',
      icon: CheckCircle2,
    },
    disconnected: {
      dot: 'bg-rose-500',
      text: 'Disconnected',
      color: 'text-rose-700',
      background: 'bg-rose-50',
      icon: AlertCircle,
    },
    checking: {
      dot: 'bg-amber-500 animate-pulse',
      text: 'Checking...',
      color: 'text-amber-700',
      background: 'bg-amber-50',
      icon: RefreshCw,
    },
  }[backendStatus]

  const BackendIcon = backendIndicator.icon

  return (
    <div className="min-h-screen bg-[#f5f8fb] text-slate-800">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Brand */}
        <div className="flex h-[82px] items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/20">
              <HeartPulse size={25} />
            </div>

            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-slate-900">
                CareSync
              </h1>
              <p className="text-[11px] font-medium tracking-[1.5px] text-slate-400">
                MEDICAL
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.section}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.7px] text-slate-400">
                {group.section}
              </p>

              <div className="space-y-1">
                {group.items.map(({ label, icon: Icon }) => {
                  const active = activePage === label

                  return (
                    <button
                      key={label}
                      onClick={() => navigateTo(label)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-medium transition-all ${
                        active
                          ? 'bg-teal-50 text-teal-800 shadow-sm'
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        size={18}
                        strokeWidth={active ? 2.4 : 1.8}
                      />

                      <span>{label}</span>

                      {label === 'Human Approvals' && (
                        <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                          Review
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div className="border-t border-slate-100 p-4">
          <button
            onClick={checkBackend}
            disabled={checkingBackend}
            className={`w-full rounded-xl p-3 text-left transition hover:ring-1 hover:ring-slate-200 ${backendIndicator.background}`}
            title="Click to check backend connection"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${backendIndicator.dot}`} />
                <span className="text-xs font-semibold text-slate-700">
                  Backend connection
                </span>
              </div>
              <BackendIcon
                size={14}
                className={`${backendIndicator.color} ${checkingBackend ? 'animate-spin' : ''}`}
              />
            </div>

            <div className="mt-2 flex items-center justify-between pl-4">
              <span className={`text-[11px] font-semibold ${backendIndicator.color}`}>
                {backendIndicator.text}
              </span>
              <span className="text-[10px] text-slate-400">
                Click to retry
              </span>
            </div>
          </button>

          <button
            onClick={() => setSettingsOpen(true)}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <Settings size={17} />
            Settings
            <ArrowRight size={14} className="ml-auto text-slate-300" />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-[270px]">

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xl sm:px-7 lg:px-9">

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                <Stethoscope size={13} />
                Care Operations
              </div>

              <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-900">
                {activePage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">

            {/* Functional workspace search */}
            <div
              ref={searchContainerRef}
              className="relative hidden md:block"
            >
              <div className={`flex items-center gap-2 rounded-xl border bg-slate-50 px-3 py-2 transition ${
                searchOpen
                  ? 'border-teal-400 bg-white ring-2 ring-teal-100'
                  : 'border-slate-200'
              }`}>
                <Search size={15} className="text-slate-400" />

                <input
                  ref={searchRef}
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value)
                    setSearchOpen(true)
                  }}
                  onFocus={() => setSearchOpen(true)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search workspace..."
                  className="w-36 bg-transparent text-xs outline-none placeholder:text-slate-400 lg:w-40"
                />

                {searchQuery ? (
                  <button
                    onClick={() => {
                      setSearchQuery('')
                      setSearchOpen(true)
                      searchRef.current?.focus()
                    }}
                    className="text-slate-400 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                ) : (
                  <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] text-slate-400">
                    /
                  </span>
                )}
              </div>

              {searchOpen && (
                <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Command size={14} className="text-teal-700" />
                      <p className="text-[11px] font-bold text-slate-700">
                        Workspace navigation
                      </p>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Search and open an application section.
                    </p>
                  </div>

                  <div className="max-h-80 overflow-y-auto p-2">
                    {searchResults.length > 0 ? (
                      searchResults.map(({ label, icon: Icon }) => (
                        <button
                          key={label}
                          onClick={() => navigateTo(label)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-teal-50 ${
                            activePage === label
                              ? 'bg-teal-50 text-teal-800'
                              : 'text-slate-600'
                          }`}
                        >
                          <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                            <Icon size={15} />
                          </div>
                          <span className="flex-1 text-xs font-semibold">
                            {label}
                          </span>
                          <ArrowRight size={13} className="text-slate-300" />
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-8 text-center">
                        <Search size={20} className="mx-auto text-slate-300" />
                        <p className="mt-2 text-xs font-semibold text-slate-600">
                          No matching pages
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          Try another search term.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 bg-slate-50 px-4 py-2">
                    <p className="text-[9px] text-slate-400">
                      Press Enter to open the first result · Esc to close
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Functional notification panel */}
            <div ref={notificationRef} className="relative">
              <button
                onClick={() => {
                  setNotificationOpen((current) => !current)
                  setSearchOpen(false)
                }}
                className={`relative rounded-xl border p-2.5 transition ${
                  notificationOpen
                    ? 'border-teal-200 bg-teal-50 text-teal-700'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
                aria-label="Open notifications"
                aria-expanded={notificationOpen}
              >
                <Bell size={18} />
              </button>

              {notificationOpen && (
                <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[310px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 sm:w-[350px]">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Notifications
                      </h3>
                      <p className="mt-1 text-[10px] text-slate-400">
                        CareSync workspace
                      </p>
                    </div>
                    <button
                      onClick={() => setNotificationOpen(false)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                      aria-label="Close notifications"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="px-4 py-6 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                      <Bell size={21} />
                    </div>
                    <p className="mt-3 text-xs font-bold text-slate-800">
                      Notification panel is available
                    </p>
                    <p className="mx-auto mt-1 max-w-[240px] text-[10px] leading-5 text-slate-400">
                      Your current backend does not expose a dedicated
                      notification feed. Use these shortcuts to review
                      important workspace activity.
                    </p>
                  </div>

                  <div className="space-y-1 border-t border-slate-100 p-2">
                    <button
                      onClick={() => navigateTo('Human Approvals')}
                      className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-amber-50"
                    >
                      <div className="rounded-lg bg-amber-50 p-2 text-amber-700">
                        <ShieldCheck size={16} />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-slate-700">
                          Human approvals
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          Review pending care decisions
                        </p>
                      </div>
                      <ArrowRight size={14} className="text-slate-300" />
                    </button>

                    <button
                      onClick={() => navigateTo('Agent Activity')}
                      className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-teal-50"
                    >
                      <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
                        <Activity size={16} />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-slate-700">
                          Agent activity
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          Inspect recorded agent operations
                        </p>
                      </div>
                      <ArrowRight size={14} className="text-slate-300" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            {/* Existing profile display */}
            <button
              onClick={() => setSettingsOpen(true)}
              className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-50"
              aria-label="Open workspace information"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-sm font-bold text-teal-800">
                CS
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-[150px] truncate text-xs font-semibold text-slate-800">
                  {user?.email || 'Hospital Account'}
                </p>
                <p className="text-[10px] text-slate-400">
                  Hospital Administrator
                </p>
              </div>

              <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <section className="px-4 pb-10 pt-7 sm:px-7 lg:px-9">
          <div className="mb-7">
            <p className="text-sm text-slate-500">
              {pageDescriptions[activePage]}
            </p>
          </div>

          {/* Page routing - unchanged */}
          {activePage === 'Reports' ? (
            <Reports />
          ) : activePage === 'Agent Activity' ? (
            <AgentActivity />
          ) : activePage === 'Reminders' ? (
            <Reminders />
          ) : activePage === 'Diagnostics' ? (
            <Diagnostics />
          ) : activePage === 'Medications' ? (
            <Medications />
          ) : activePage === 'Appointments' ? (
            <Appointments />
          ) : activePage === 'Care Plans' ? (
            <CarePlans />
          ) : activePage === 'Human Approvals' ? (
            <HumanApprovals />
          ) : activePage === 'Discharge Analysis' ? (
            <DischargeAnalysis />
          ) : activePage === 'Patients' ? (
            <Patients />
          ) : activePage === 'Overview' ? (
            <Dashboard />
          ) : (
            <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-center">
              <div className="rounded-2xl bg-teal-50 p-4 text-teal-600">
                <ClipboardList size={28} />
              </div>

              <h3 className="mt-5 text-base font-bold text-slate-800">
                {activePage}
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">
                This workspace will be implemented and connected to your
                CareSync Medical backend in the next development steps.
              </p>
            </div>
          )}
        </section>
      </main>

      {/* Settings panel */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSettingsOpen(false)
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                  <Settings size={19} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Workspace settings
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Application information and connection status
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close settings"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                    <HeartPulse size={21} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      CareSync Medical
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Post-discharge care coordination
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2">
                  <Server size={15} className="text-slate-500" />
                  <p className="text-xs font-bold text-slate-800">
                    Backend connection
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${backendIndicator.dot}`} />
                    <span className={`text-xs font-semibold ${backendIndicator.color}`}>
                      {backendIndicator.text}
                    </span>
                  </div>

                  <button
                    onClick={checkBackend}
                    disabled={checkingBackend}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={12}
                      className={checkingBackend ? 'animate-spin' : ''}
                    />
                    Test connection
                  </button>
                </div>

                <p className="mt-2 break-all text-[10px] text-slate-400">
                  {API_BASE_URL}
                </p>
                <p className="mt-2 text-[10px] text-slate-500">
                  {backendMessage}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2">
                  <Info size={15} className="text-slate-500" />
                  <p className="text-xs font-bold text-slate-800">
                    Workspace information
                  </p>
                </div>

                <div className="mt-3 space-y-2.5">
                  <div className="flex justify-between gap-3 text-xs">
                    <span className="text-slate-400">Application</span>
                    <span className="font-medium text-slate-700">
                      CareSync Medical
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs">
                    <span className="text-slate-400">Workspace</span>
                    <span className="max-w-[190px] truncate font-medium text-slate-700">
                      {user?.email || 'Hospital Account'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs">
                    <span className="text-slate-400">Current section</span>
                    <span className="font-medium text-slate-700">
                      {activePage}
                    </span>
                  </div>
                </div>
              </div>

              <p className="flex items-start gap-2 text-[10px] leading-5 text-slate-400">
                <ShieldCheck size={13} className="mt-0.5 shrink-0 text-teal-600" />
                Existing application configuration and backend settings are
                preserved. This panel does not modify them.
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3">
              <button
                onClick={onLogout}
                className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
              >
                Sign out
              </button>
              <button
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loginRole, setLoginRole] = useState(null)

  useEffect(() => {
    let active = true

    const restoreSession = async () => {
      const token = getAuthToken()

      if (!token) {
        if (active) setLoading(false)
        return
      }

      try {
        const currentUser = await api.get('/api/auth/me')
        if (active) setUser(currentUser)
      } catch {
        clearAuthToken()
      } finally {
        if (active) setLoading(false)
      }
    }

    restoreSession()

    return () => {
      active = false
    }
  }, [])

  const handleLoginSuccess = (currentUser) => {
    setUser(currentUser)
    setLoginRole(null)
  }

  const handleLogout = () => {
    clearAuthToken()
    setUser(null)
    setLoginRole(null)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f8fb]">
        <div className="text-center">
          <HeartPulse size={36} className="mx-auto animate-pulse text-teal-700" />
          <p className="mt-3 text-sm font-semibold text-slate-600">
            Loading CareSync Medical...
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <>
        <PublicHome onOpenLogin={setLoginRole} />
        {loginRole && (
          <Login
            role={loginRole}
            onClose={() => setLoginRole(null)}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
      </>
    )
  }

  if (user.role === 'department_head') {
    return (
      <DepartmentHeadDashboard
        user={user}
        onLogout={handleLogout}
      />
    )
  }

  if (user.role === 'hospital') {
    return <HospitalApp user={user} onLogout={handleLogout} />
  }

  if (user.role === 'patient') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f8fb] p-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <HeartPulse size={38} className="mx-auto text-teal-700" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Patient Portal
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Welcome, {user.patient_name || 'Patient'}.
          </p>
          <p className="mt-3 text-xs text-slate-400">
            Your patient dashboard will be connected in the next step.
          </p>
          <button
            onClick={handleLogout}
            className="mt-6 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Sign out
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f8fb] p-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">This account has an unrecognized portal role.</p>
        <button onClick={handleLogout} className="mt-4 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white">Sign out</button>
      </div>
    </div>
  )
}
