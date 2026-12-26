
import { useEffect, useState } from 'react'
import {
  Pill,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Store,
  Package,
  ClipboardList,
  UserRound,
  Activity
} from 'lucide-react'

import { api } from '../services/api'
import PatientSelector from '../components/PatientSelector'

export default function Medications() {
  const [patients, setPatients] = useState([])
  const [workflows, setWorkflows] = useState([])

  const [workflowId, setWorkflowId] = useState('')
  const [patientId, setPatientId] = useState('')
  const [medicineName, setMedicineName] = useState('')

  const [result, setResult] = useState(null)

  const [loading, setLoading] = useState(true)
  const [checking, setChecking] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Load patients and workflows
  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [patientData, workflowData] = await Promise.all([
        api.get('/api/patients/'),
        api.get('/api/workflows/')
      ])

      setPatients(Array.isArray(patientData) ? patientData : [])
      setWorkflows(Array.isArray(workflowData) ? workflowData : [])
    } catch (err) {
      setError(err.message || 'Unable to load medication workspace.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Find selected workflow and patient
  const patientWorkflows = workflows.filter((w) => String(w.patient_id) === String(patientId))

  const selectedWorkflow = workflows.find(
    (workflow) => workflow.workflow_id === workflowId
  )

  const selectedPatient = patients.find(
    (patient) =>
      String(patient.id) === String(selectedWorkflow?.patient_id)
  )

  // Check medication availability
  const checkAvailability = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')
    setResult(null)

    if (!workflowId) {
      setError('Please select a care workflow.')
      return
    }

    if (medicineName.trim().length < 2) {
      setError('Enter a valid medicine name.')
      return
    }

    setChecking(true)

    try {
      const data = await api.post(
        '/api/medications/check-availability',
        {
          workflow_id: workflowId,
          medicine_name: medicineName.trim()
        }
      )

      setResult(data)

      setSuccess(
        data.medication_check?.message ||
        'Medication availability check completed.'
      )
    } catch (err) {
      setError(
        err.message || 'Unable to check medication availability.'
      )
    } finally {
      setChecking(false)
    }
  }

  const availablePharmacies =
    result?.medication_check?.available_pharmacies || []

  const unavailablePharmacies =
    result?.medication_check?.unavailable_pharmacies || []

  const totalPharmacies =
    availablePharmacies.length + unavailablePharmacies.length

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            Care coordination workspace
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            Medications
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Check simulated pharmacy availability for post-discharge
            medication coordination.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {/* Medication Overview */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Registered Patients
            </p>

            <div className="rounded-xl bg-sky-50 p-2.5 text-sky-700">
              <UserRound size={19} />
            </div>
          </div>

          <h3 className="mt-4 text-3xl font-bold text-slate-900">
            {patients.length}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Available patient records
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Care Workflows
            </p>

            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <Activity size={19} />
            </div>
          </div>

          <h3 className="mt-4 text-3xl font-bold text-slate-900">
            {workflows.length}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Recorded workflows
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Pharmacies
            </p>

            <div className="rounded-xl bg-teal-50 p-2.5 text-cyan-700">
              <Store size={19} />
            </div>
          </div>

          <h3 className="mt-4 text-3xl font-bold text-slate-900">
            3
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Simulated pharmacy sources
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Last Check
            </p>

            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
              <ClipboardList size={19} />
            </div>
          </div>

          <h3 className="mt-4 text-xl font-bold text-slate-900">
            {result ? 'Completed' : 'Not checked'}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Current session
          </p>
        </div>

      </div>

      {/* Medication Search */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
            <Pill size={22} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Medication Availability Check
            </h3>

            <p className="text-sm text-slate-500">
              Search simulated pharmacy inventory for a selected care
              workflow.
            </p>
          </div>
        </div>

        <form
          onSubmit={checkAvailability}
          className="space-y-5"
        >

          <div className="space-y-4">
            <PatientSelector
              patients={patients}
              value={patientId}
              onChange={(id) => {
                setPatientId(id)
                setWorkflowId('')
                setResult(null)
                setSuccess('')
                setError('')
              }}
              disabled={loading || checking}
              label="Select Patient"
              placeholder="Search patient name, ID or phone..."
            />

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Select Care Workflow
              </label>
              <select
                value={workflowId}
                onChange={(e) => {
                  setWorkflowId(e.target.value)
                  setResult(null)
                  setSuccess('')
                  setError('')
                }}
                disabled={loading || checking || !patientId || patientWorkflows.length === 0}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-600 disabled:bg-slate-50"
              >
                <option value="">
                  {patientId ? 'Choose this patient’s care workflow' : 'Select a patient first'}
                </option>
                {patientWorkflows.map((workflow) => (
                  <option key={workflow.workflow_id} value={workflow.workflow_id}>
                    {workflow.status || 'Care workflow'} — {workflow.workflow_id}
                  </option>
                ))}
              </select>
              {patientId && patientWorkflows.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">No care workflow is available for this patient.</p>
              )}
            </div>
          </div>

          {selectedWorkflow && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
              <div className="rounded-xl bg-white p-2.5 text-cyan-700">
                <UserRound size={20} />
              </div>

              <div>
                <p className="font-semibold text-slate-800">
                  {selectedPatient?.name || 'Selected Patient'}
                </p>

                <p className="text-xs text-slate-500">
                  Patient ID: {selectedWorkflow.patient_id}
                </p>

                <p className="mt-1 text-xs text-cyan-700">
                  Workflow: {selectedWorkflow.workflow_id}
                </p>
              </div>

              <span className="ml-auto rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                {selectedWorkflow.status}
              </span>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Medicine Name
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Pill
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  placeholder="Enter medicine name, e.g. metformin"
                  disabled={checking}
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-cyan-600"
                />
              </div>

              <button
                type="submit"
                disabled={checking || loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-sm font-semibold text-white hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {checking ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Search size={18} />
                )}

                Check Availability
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-400">
              Demo inventory includes paracetamol, metformin,
              amoxicillin and atorvastatin.
            </p>
          </div>

        </form>
      </section>

      {/* Availability Results */}
      {result && (
        <section className="space-y-5">

          {/* Result Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Pharmacy Availability Results
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Inventory results for{' '}
                <span className="font-semibold capitalize text-slate-700">
                  {result.medication_check?.medicine}
                </span>
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                result.medication_check?.status === 'available'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              {result.medication_check?.status === 'available'
                ? 'Availability Found'
                : 'Unavailable'}
            </span>
          </div>

          {/* Result Metrics */}
          <div className="grid gap-4 sm:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Pharmacies Checked
              </p>

              <h3 className="mt-3 text-3xl font-bold text-slate-900">
                {totalPharmacies}
              </h3>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Available Pharmacies
              </p>

              <h3 className="mt-3 text-3xl font-bold text-emerald-700">
                {availablePharmacies.length}
              </h3>
            </div>

            <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Unavailable Pharmacies
              </p>

              <h3 className="mt-3 text-3xl font-bold text-red-600">
                {unavailablePharmacies.length}
              </h3>
            </div>

          </div>

          {/* Available Pharmacies */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                <CheckCircle2 size={20} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Available Pharmacies
                </h3>

                <p className="text-sm text-slate-500">
                  Pharmacies reporting positive simulated inventory.
                </p>
              </div>
            </div>

            {availablePharmacies.length === 0 ? (
              <div className="p-8 text-center">
                <AlertCircle
                  size={28}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-sm text-slate-500">
                  No pharmacies currently report availability.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                {availablePharmacies.map((pharmacy) => (
                  <div
                    key={pharmacy.pharmacy_id}
                    className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="rounded-lg bg-white p-2 text-emerald-700">
                        <Store size={20} />
                      </div>

                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        Available
                      </span>
                    </div>

                    <h4 className="mt-4 font-bold text-slate-800">
                      {pharmacy.pharmacy_name}
                    </h4>

                    <p className="mt-1 text-xs text-slate-500">
                      Pharmacy ID: {pharmacy.pharmacy_id}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-emerald-100 pt-4">
                      <span className="text-sm text-slate-500">
                        Available quantity
                      </span>

                      <span className="flex items-center gap-2 font-bold text-emerald-700">
                        <Package size={17} />
                        {pharmacy.available_quantity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Unavailable Pharmacies */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
              <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
                <XCircle size={20} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Unavailable Pharmacies
                </h3>

                <p className="text-sm text-slate-500">
                  Pharmacies reporting zero simulated inventory.
                </p>
              </div>
            </div>

            {unavailablePharmacies.length === 0 ? (
              <div className="p-8 text-center">
                <CheckCircle2
                  size={28}
                  className="mx-auto text-emerald-500"
                />

                <p className="mt-2 text-sm text-slate-500">
                  All checked pharmacies report availability.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {unavailablePharmacies.map((pharmacy) => (
                  <div
                    key={pharmacy.pharmacy_id}
                    className="flex flex-wrap items-center justify-between gap-3 p-5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-slate-50 p-3 text-slate-500">
                        <Store size={19} />
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {pharmacy.pharmacy_name}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Pharmacy ID: {pharmacy.pharmacy_id}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-red-600">
                        Out of stock
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Quantity: {pharmacy.available_quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Human Review */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <div className="flex items-center gap-2 text-amber-800">
              <ShieldCheck size={20} />

              <h3 className="font-bold">
                Human Review Required
              </h3>
            </div>

            <p className="mt-2 text-sm leading-6 text-amber-900/80">
              Availability results have been recorded in the workflow
              activity log. A qualified human must review the information
              before any medication-related coordination action. This
              system does not prescribe, recommend dosage changes or
              independently authorize medication access.
            </p>

            <div className="mt-3 text-xs font-semibold text-amber-800">
              Workflow ID: {result.workflow_id}
            </div>
          </div>

        </section>
      )}

    </div>
  )
}
