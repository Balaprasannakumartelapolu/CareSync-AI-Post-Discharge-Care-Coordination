
import {
  HeartPulse,
  ShieldCheck,
  Activity,
  CalendarDays,
  Pill,
  FlaskConical,
  ArrowRight,
  Menu,
  X,
  BrainCircuit,
  Users,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'
import { api } from '../services/api'

export default function PublicHome({ onOpenLogin }) {
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showHospitalRegistration, setShowHospitalRegistration] = useState(false)
  const [registrationForm, setRegistrationForm] = useState({
    hospital_name: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  const [registrationLoading, setRegistrationLoading] = useState(false)
  const [registrationError, setRegistrationError] = useState('')
  const [registrationSuccess, setRegistrationSuccess] = useState('')

  const updateRegistrationField = (event) => {
    const { name, value } = event.target
    setRegistrationForm((current) => ({ ...current, [name]: value }))
  }

  const submitHospitalRegistration = async (event) => {
    event.preventDefault()
    setRegistrationError('')
    setRegistrationSuccess('')

    if (registrationForm.password !== registrationForm.confirm_password) {
      setRegistrationError('Passwords do not match.')
      return
    }

    if (registrationForm.password.length < 12) {
      setRegistrationError('Password must contain at least 12 characters.')
      return
    }

    setRegistrationLoading(true)
    try {
      const result = await api.post('/api/auth/register-hospital', {
        hospital_name: registrationForm.hospital_name.trim(),
        email: registrationForm.email.trim(),
        password: registrationForm.password,
      })
      setRegistrationSuccess(
        result.message || 'Registration submitted. Await administrator approval.'
      )
      setRegistrationForm({
        hospital_name: '',
        email: '',
        password: '',
        confirm_password: '',
      })
    } catch (error) {
      setRegistrationError(error.message || 'Hospital registration failed.')
    } finally {
      setRegistrationLoading(false)
    }
  }

  const features = [
    {
      icon: BrainCircuit,
      title: 'AI-powered care coordination',
      description:
        'Intelligent agents analyze discharge information and coordinate follow-up care workflows with human oversight.',
    },
    {
      icon: ShieldCheck,
      title: 'Human-approved decisions',
      description:
        'Consequential care coordination actions remain subject to authorized human review and approval.',
    },
    {
      icon: CalendarDays,
      title: 'Follow-up coordination',
      description:
        'Keep appointments, diagnostic progress and post-discharge activities organized in one workspace.',
    },
    {
      icon: Pill,
      title: 'Medication access visibility',
      description:
        'Review medication availability information and coordinate access using the platform’s simulated workflows.',
    },
    {
      icon: Activity,
      title: 'Care journey monitoring',
      description:
        'Track pending care tasks, reminders and workflow activity throughout the recovery journey.',
    },
    {
      icon: Users,
      title: 'Connected care teams',
      description:
        'Give hospital teams and patients separate experiences designed around their responsibilities.',
    },
  ]

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#home" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/20">
              <HeartPulse size={25} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                CareSync
              </h1>
              <p className="text-[10px] font-semibold tracking-[2px] text-slate-400">
                MEDICAL
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-8 md:flex">
            <a href="#home" className="text-sm font-medium text-slate-600 hover:text-teal-700">Home</a>
            <a href="#about" className="text-sm font-medium text-slate-600 hover:text-teal-700">About</a>
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-teal-700">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-teal-700">How it works</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => onOpenLogin('patient')}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Patient Portal
            </button>
            <button
              onClick={() => setShowHospitalRegistration(true)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-teal-700 hover:bg-teal-50"
            >
              Register Hospital
            </button>
            <button
              onClick={() => onOpenLogin('hospital')}
              className="flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-teal-800"
            >
              Hospital Portal <ArrowRight size={15} />
            </button>
          </div>

          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileMenu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenu && (
          <div className="space-y-2 border-t border-slate-100 bg-white p-5 md:hidden">
            <a onClick={() => setMobileMenu(false)} href="#about" className="block rounded-lg p-3 text-sm font-medium hover:bg-slate-50">About</a>
            <a onClick={() => setMobileMenu(false)} href="#features" className="block rounded-lg p-3 text-sm font-medium hover:bg-slate-50">Features</a>
            <a onClick={() => setMobileMenu(false)} href="#how-it-works" className="block rounded-lg p-3 text-sm font-medium hover:bg-slate-50">How it works</a>
            <button onClick={() => { setMobileMenu(false); onOpenLogin('patient') }} className="w-full rounded-lg border border-slate-200 p-3 text-left text-sm font-semibold">Patient Portal</button>
            <button onClick={() => { setMobileMenu(false); setShowHospitalRegistration(true) }} className="w-full rounded-lg border border-teal-200 p-3 text-left text-sm font-semibold text-teal-700">Register Hospital</button>
            <button onClick={() => { setMobileMenu(false); onOpenLogin('hospital') }} className="w-full rounded-lg bg-teal-700 p-3 text-left text-sm font-semibold text-white">Hospital Portal</button>
          </div>
        )}
      </header>

      <main>
        <section id="home" className="relative overflow-hidden bg-[#102b43]">
          <div className="absolute -right-24 -top-32 h-[500px] w-[500px] rounded-full border-[65px] border-teal-400/10" />
          <div className="absolute -bottom-60 left-1/3 h-[450px] w-[450px] rounded-full bg-teal-500/10 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-300/10 px-4 py-2 text-[10px] font-bold tracking-[1.6px] text-teal-200">
                <Activity size={13} />
                INTELLIGENT POST-DISCHARGE CARE
              </div>

              <h2 className="mt-7 max-w-2xl text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-[58px]">
                Better transitions.
                <br />
                Connected care.
                <br />
                <span className="text-teal-300">Healthier outcomes.</span>
              </h2>

              <p className="mt-6 max-w-xl text-base leading-8 text-slate-300">
                A connected care coordination platform that helps healthcare
                teams organize post-discharge journeys through AI-assisted
                workflows, patient engagement and human oversight.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => onOpenLogin('hospital')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-6 py-4 text-sm font-bold text-white shadow-xl shadow-teal-950/20 transition hover:bg-teal-400"
                >
                  Access Hospital Portal <ArrowRight size={17} />
                </button>
                <button
                  onClick={() => onOpenLogin('patient')}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Access Patient Portal
                </button>
                <button
                  onClick={() => setShowHospitalRegistration(true)}
                  className="flex items-center justify-center rounded-xl border border-teal-300/40 px-6 py-4 text-sm font-semibold text-teal-200 transition hover:bg-white/10"
                >
                  Register Hospital
                </button>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-300">
                <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-teal-300" /> Role-based access</span>
                <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-teal-300" /> Human oversight</span>
                <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-teal-300" /> Connected workflows</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-lg">
              <div className="rounded-[30px] border border-white/10 bg-white/10 p-3 shadow-2xl backdrop-blur-xl">
                <div className="rounded-[23px] bg-white p-6 sm:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-teal-700">CARE COORDINATION</p>
                      <h3 className="mt-1 text-xl font-bold text-slate-900">One connected journey</h3>
                    </div>
                    <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
                      <HeartPulse size={24} />
                    </div>
                  </div>

                  <div className="mt-7 space-y-4">
                    {[
                      { icon: BrainCircuit, title: 'AI discharge analysis', detail: 'Extract and organize care requirements', status: 'Analysis' },
                      { icon: ShieldCheck, title: 'Human review', detail: 'Authorize consequential care actions', status: 'Approval' },
                      { icon: CalendarDays, title: 'Follow-up coordination', detail: 'Organize appointments and diagnostics', status: 'Coordination' },
                      { icon: Activity, title: 'Recovery monitoring', detail: 'Track tasks and reminders', status: 'Monitoring' },
                    ].map(({ icon: Icon, title, detail, status }, index) => (
                      <div key={title} className="flex items-center gap-4 rounded-2xl border border-slate-100 p-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                          <Icon size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-800">{title}</p>
                          <p className="mt-1 text-xs text-slate-500">{detail}</p>
                        </div>
                        <span className="hidden rounded-full bg-slate-50 px-2 py-1 text-[9px] font-semibold text-slate-500 sm:block">{status}</span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-5 text-center text-[10px] text-slate-400">
                    AI-assisted coordination with human oversight
                  </p>
                </div>
              </div>
              <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-white/10 bg-[#17445a] px-5 py-4 text-white shadow-xl sm:block">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <ShieldCheck size={16} className="text-teal-300" />
                  Human-guided care
                </div>
                <p className="mt-1 text-[10px] text-slate-300">People remain in control</p>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[2px] text-teal-700">About CareSync</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Making the transition from hospital to home more coordinated
            </h2>
            <p className="mt-5 text-sm leading-8 text-slate-500">
              CareSync Medical brings care tasks, follow-up coordination,
              patient communication and AI-assisted workflow management into
              one connected platform.
            </p>
          </div>
        </section>

        <section id="features" className="bg-[#f5f8fb] px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[2px] text-teal-700">Platform capabilities</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Connected tools for every stage of care
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-500">
                A coordinated workspace for healthcare teams and a dedicated
                experience for patients.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon size={23} />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-slate-900">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[2px] text-teal-700">How it works</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">A connected care journey</h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              ['01', 'Understand', 'Organize discharge information and identify follow-up requirements.'],
              ['02', 'Coordinate', 'Generate care tasks and coordinate next steps with authorized human review.'],
              ['03', 'Monitor', 'Track patient progress, reminders and follow-up activities.'],
            ].map(([number, title, description]) => (
              <div key={number} className="rounded-2xl border border-slate-200 p-7">
                <p className="text-sm font-bold tracking-widest text-teal-700">{number}</p>
                <h3 className="mt-4 text-xl font-bold text-slate-900">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#102b43] px-5 py-16 text-center text-white sm:px-8">
          <h2 className="text-3xl font-bold">Continue to your CareSync portal</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300">
            Choose the secure workspace that matches your role.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button onClick={() => onOpenLogin('hospital')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-6 py-3.5 text-sm font-bold text-white hover:bg-teal-400">
              Hospital Portal <ChevronRight size={17} />
            </button>
            <button onClick={() => onOpenLogin('patient')} className="rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10">
              Patient Portal
            </button>
            <button onClick={() => setShowHospitalRegistration(true)} className="rounded-xl border border-teal-300/40 px-6 py-3.5 text-sm font-semibold text-teal-200 hover:bg-white/10">
              Register Hospital
            </button>
          </div>
        </section>
      </main>

      {showHospitalRegistration && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.8px] text-teal-700">Hospital onboarding</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">Register your hospital</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">Submit your organization details. Your account will be available after platform administrator approval.</p>
              </div>
              <button
                type="button"
                onClick={() => { setShowHospitalRegistration(false); setRegistrationError(''); setRegistrationSuccess('') }}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close registration"
              >
                <X size={20} />
              </button>
            </div>

            {registrationSuccess ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-center gap-2 font-semibold text-emerald-800">
                  <CheckCircle2 size={20} /> Registration submitted
                </div>
                <p className="mt-2 text-sm leading-6 text-emerald-700">{registrationSuccess}</p>
                <p className="mt-2 text-xs text-emerald-700">You can sign in after the administrator approves your hospital account.</p>
                <button
                  type="button"
                  onClick={() => { setShowHospitalRegistration(false); setRegistrationSuccess('') }}
                  className="mt-5 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={submitHospitalRegistration} className="mt-6 space-y-4">
                {registrationError && (
                  <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{registrationError}</div>
                )}
                <div>
                  <label htmlFor="hospital_name" className="mb-1.5 block text-sm font-semibold text-slate-700">Hospital name</label>
                  <input id="hospital_name" name="hospital_name" required minLength={2} maxLength={255} value={registrationForm.hospital_name} onChange={updateRegistrationField} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" placeholder="Enter registered hospital name" />
                </div>
                <div>
                  <label htmlFor="hospital_email" className="mb-1.5 block text-sm font-semibold text-slate-700">Authorized email</label>
                  <input id="hospital_email" name="email" type="email" required maxLength={255} value={registrationForm.email} onChange={updateRegistrationField} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" placeholder="name@hospital.com" />
                </div>
                <div>
                  <label htmlFor="hospital_password" className="mb-1.5 block text-sm font-semibold text-slate-700">Password</label>
                  <input id="hospital_password" name="password" type="password" required minLength={12} maxLength={128} value={registrationForm.password} onChange={updateRegistrationField} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" placeholder="At least 12 characters" />
                </div>
                <div>
                  <label htmlFor="hospital_confirm_password" className="mb-1.5 block text-sm font-semibold text-slate-700">Confirm password</label>
                  <input id="hospital_confirm_password" name="confirm_password" type="password" required minLength={12} maxLength={128} value={registrationForm.confirm_password} onChange={updateRegistrationField} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10" placeholder="Re-enter your password" />
                </div>
                <div className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">Hospital registrations are reviewed by the CareSync platform administrator. Submission does not grant immediate portal access.</div>
                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                  <button type="button" onClick={() => setShowHospitalRegistration(false)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                  <button type="submit" disabled={registrationLoading} className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60">{registrationLoading ? 'Submitting...' : 'Submit registration'}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <footer className="border-t border-slate-100 bg-white px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CareSync Medical. All rights reserved.</p>
          <p>AI-assisted care coordination · Human oversight</p>
        </div>
      </footer>
    </div>
  )
}
