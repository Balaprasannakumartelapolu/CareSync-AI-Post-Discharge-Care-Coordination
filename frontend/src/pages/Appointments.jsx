
import { useEffect, useState } from 'react'
import {
  CalendarDays, Search, RefreshCw, Clock, MapPin,
  CheckCircle2, XCircle, AlertCircle, Loader2,
  UserRound, ShieldCheck, ClipboardCheck
} from 'lucide-react'
import { api } from '../services/api'
import PatientSelector from '../components/PatientSelector'

export default function Appointments() {
  const [patients, setPatients] = useState([])
  const [patientId, setPatientId] = useState('')
  const [specialty, setSpecialty] = useState('cardiology')
  const [preferredDate, setPreferredDate] = useState('')
  const [slots, setSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [bookingRequest, setBookingRequest] = useState(null)
  const [bookingResult, setBookingResult] = useState(null)

  const [appointmentHistory, setAppointmentHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const [searching, setSearching] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Load registered patients
  const loadPatients = async () => {
    setLoading(true)

    try {
      const data = await api.get('/api/patients/')
      setPatients(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load patients.')
    } finally {
      setLoading(false)
    }
  }

  // Load permanently stored appointment records
  const loadAppointmentHistory = async () => {
    setHistoryLoading(true)

    try {
      const data = await api.get('/api/appointments/history')
      setAppointmentHistory(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load appointment history.')
    } finally {
      setHistoryLoading(false)
    }
  }

  // Initial loading
  useEffect(() => {
    loadPatients()
    loadAppointmentHistory()
  }, [])

  // Refresh both patients and booking history
  const refreshPage = () => {
    loadPatients()
    loadAppointmentHistory()
  }

  // Search available appointments
  const searchAppointments = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')
    setSlots([])
    setSelectedSlot(null)
    setBookingRequest(null)
    setBookingResult(null)

    if (!patientId) {
      setError('Select a patient before searching.')
      return
    }

    if (!specialty.trim()) {
      setError('Select an appointment specialty.')
      return
    }

    setSearching(true)

    try {
      const params = new URLSearchParams({
        specialty: specialty.trim()
      })

      if (preferredDate) {
        params.append('preferred_date', preferredDate)
      }

      const result = await api.get(
        `/api/appointments/search?${params.toString()}`
      )

      setSlots(result.available_slots || [])

      if (result.status === 'alternatives_found') {
        setSuccess(result.message)
      } else if (!result.available_slots?.length) {
        setSuccess('No available slots were found for this specialty.')
      }
    } catch (err) {
      setError(err.message || 'Appointment search failed.')
    } finally {
      setSearching(false)
    }
  }

  // Prepare booking request
  const prepareBooking = async () => {
    if (!patientId) {
      setError('Select a patient before preparing a booking.')
      return
    }

    if (!selectedSlot) {
      setError('Select an available appointment slot.')
      return
    }

    setPreparing(true)
    setError('')
    setSuccess('')
    setBookingResult(null)

    try {
      const result = await api.post(
        '/api/appointments/prepare-booking',
        {
          patient_id: patientId,
          slot_id: selectedSlot.slot_id
        }
      )

      if (result.status === 'error') {
        throw new Error(result.message || 'Unable to prepare booking.')
      }

      setBookingRequest(result)
      setSuccess('Booking request prepared. Patient approval is required.')
    } catch (err) {
      setError(err.message || 'Unable to prepare appointment booking.')
    } finally {
      setPreparing(false)
    }
  }

  // Confirm or reject booking
  const confirmBooking = async (approved) => {
    if (!bookingRequest) return

    setConfirming(true)
    setError('')
    setSuccess('')

    try {
      const result = await api.post(
        '/api/appointments/confirm-booking',
        {
          request_id: bookingRequest.request_id,
          patient_id: bookingRequest.patient_id,
          approved
        }
      )

      setBookingResult(result)
      setBookingRequest(null)
      setSelectedSlot(null)

      // Reload persistent booking history
      await loadAppointmentHistory()

      if (result.status === 'confirmed') {
        setSuccess('Simulated appointment booking confirmed successfully.')
      } else if (result.status === 'rejected') {
        setSuccess('Appointment booking request was rejected.')
      } else {
        setError(result.message || 'Booking could not be confirmed.')
      }
    } catch (err) {
      setError(err.message || 'Unable to process booking confirmation.')
    } finally {
      setConfirming(false)
    }
  }

  const selectedPatient = patients.find(
    (patient) => String(patient.id) === String(patientId)
  )

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            Care coordination workspace
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            Appointments
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Find appointment availability and coordinate patient approval.
          </p>
        </div>

        <button
          onClick={refreshPage}
          disabled={loading || historyLoading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Appointment Search */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-cyan-50 p-3 text-cyan-800">
            <CalendarDays size={22} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Find Available Appointments
            </h3>

            <p className="text-sm text-slate-500">
              Search the simulated hospital appointment schedule.
            </p>
          </div>
        </div>

        <form
          onSubmit={searchAppointments}
          className="grid gap-4 md:grid-cols-2"
        >
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Patient
            </label>

            <PatientSelector
              patients={patients}
              value={patientId}
              onChange={setPatientId}
              disabled={loading || searching || preparing}
              label=""
              placeholder="Search patient name, ID or phone..."
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Medical Specialty
            </label>

            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              disabled={searching}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-700"
            >
              <option value="cardiology">Cardiology</option>
              <option value="orthopedics">Orthopedics</option>
              <option value="general medicine">General Medicine</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Preferred Date (Optional)
            </label>

            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              disabled={searching}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-700"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={searching || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-800 px-5 py-3 font-semibold text-white hover:bg-cyan-900 disabled:opacity-50"
            >
              {searching ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Search size={18} />
              )}

              Search Available Slots
            </button>
          </div>
        </form>
      </section>

      {/* Selected Patient */}
      {selectedPatient && (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="rounded-xl bg-cyan-50 p-3 text-cyan-800">
            <UserRound size={20} />
          </div>

          <div>
            <p className="font-semibold text-slate-800">
              {selectedPatient.name}
            </p>

            <p className="text-xs text-slate-500">
              Selected patient · {selectedPatient.id}
            </p>
          </div>
        </div>
      )}

      {/* Available Slots */}
      {slots.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Available Appointment Slots
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {slots.length} simulated slot(s) found.
              </p>
            </div>

            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              Simulation
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {slots.map((slot) => (
              <button
                key={slot.slot_id}
                type="button"
                onClick={() => {
                  setSelectedSlot(slot)
                  setBookingRequest(null)
                  setBookingResult(null)
                }}
                className={`rounded-2xl border p-5 text-left transition ${
                  selectedSlot?.slot_id === slot.slot_id
                    ? 'border-cyan-700 bg-cyan-50 ring-2 ring-cyan-100'
                    : 'border-slate-200 bg-white hover:border-cyan-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {slot.specialty}
                  </span>

                  {selectedSlot?.slot_id === slot.slot_id && (
                    <CheckCircle2 size={19} className="text-cyan-800" />
                  )}
                </div>

                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <CalendarDays size={17} />
                    {slot.date}
                  </p>

                  <p className="flex items-center gap-2">
                    <Clock size={17} />
                    {slot.time}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={17} />
                    Slot ID: {slot.slot_id}
                  </p>
                </div>

                <p className="mt-4 text-xs font-semibold text-emerald-700">
                  {slot.available ? 'Available' : 'Unavailable'}
                </p>
              </button>
            ))}
          </div>

          <button
            onClick={prepareBooking}
            disabled={!selectedSlot || !patientId || preparing}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-800 px-5 py-3.5 font-semibold text-white hover:bg-cyan-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {preparing ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <ClipboardCheck size={18} />
            )}

            Prepare Booking Request
          </button>
        </section>
      )}

      {/* Patient Approval */}
      {bookingRequest && (
        <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <ShieldCheck size={22} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Patient Approval Required
              </h3>

              <p className="text-sm text-slate-500">
                Review the prepared booking request before confirmation.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Booking request ID</p>

            <p className="mt-1 break-all text-sm font-semibold text-slate-800">
              {bookingRequest.request_id}
            </p>

            <p className="mt-3 text-sm text-slate-600">
              Slot: {bookingRequest.slot_id}
            </p>

            <p className="mt-1 text-sm text-slate-600">
              Patient: {selectedPatient?.name || bookingRequest.patient_id}
            </p>

            <p className="mt-2 text-xs font-semibold text-amber-700">
              {bookingRequest.status}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => confirmBooking(false)}
              disabled={confirming}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              <XCircle size={18} />
              Reject Booking
            </button>

            <button
              onClick={() => confirmBooking(true)}
              disabled={confirming}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-800 px-4 py-3 font-semibold text-white hover:bg-cyan-900 disabled:opacity-50"
            >
              {confirming ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <CheckCircle2 size={18} />
              )}

              Approve Booking
            </button>
          </div>
        </section>
      )}

      {/* Booking Result */}
      {bookingResult && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            {bookingResult.status === 'confirmed' ? (
              <CheckCircle2 size={24} className="text-emerald-600" />
            ) : bookingResult.status === 'rejected' ? (
              <XCircle size={24} className="text-red-600" />
            ) : (
              <AlertCircle size={24} className="text-amber-600" />
            )}

            <div>
              <h3 className="font-bold text-slate-900">
                Booking Result
              </h3>

              <p className="text-sm text-slate-500">
                {bookingResult.message ||
                  `Booking status: ${bookingResult.status}`}
              </p>
            </div>
          </div>

          {bookingResult.booking && (
            <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
              <p className="font-semibold">Simulated booking confirmed</p>

              <p className="mt-2">
                Booking ID: {bookingResult.booking.request_id}
              </p>

              <p>Slot: {bookingResult.booking.slot_id}</p>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-400">
            This is a simulated booking. No real hospital appointment
            has been created.
          </p>
        </section>
      )}

      {/* Permanent Appointment History */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="font-bold text-slate-900">
              Appointment History
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Permanently stored appointment booking records.
            </p>
          </div>

          <button
            onClick={loadAppointmentHistory}
            disabled={historyLoading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {historyLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <RefreshCw size={16} />
            )}

            Refresh History
          </button>
        </div>

        {historyLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={24} className="animate-spin text-cyan-800" />
          </div>
        ) : appointmentHistory.length === 0 ? (
          <div className="py-12 text-center">
            <CalendarDays size={34} className="mx-auto text-slate-300" />

            <p className="mt-3 font-semibold text-slate-700">
              No appointment records found
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Confirmed bookings will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Patient</th>
                  <th className="px-5 py-4">Specialty</th>
                  <th className="px-5 py-4">Date & Time</th>
                  <th className="px-5 py-4">Slot ID</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Booking ID</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {appointmentHistory.map((item) => {
                  const patient = patients.find(
                    (p) => String(p.id) === String(item.patient_id)
                  )

                  return (
                    <tr
                      key={item.request_id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-800">
                          {patient?.name || item.patient_id}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {item.patient_id}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm capitalize text-slate-600">
                        {item.specialty}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.date}

                        <p className="mt-1 text-xs text-slate-400">
                          {item.time}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.slot_id}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            item.status === 'confirmed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.status === 'rejected'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-500">
                        <span title={item.request_id}>
                          {item.request_id?.slice(0, 13)}...
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
          {appointmentHistory.length} appointment record(s)
        </div>
      </section>



    </div>
  )
}
