import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ClipboardList,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
} from "lucide-react";
import apiClient, { getApiErrorMessage } from "../../api/client";

const TODAY_LOCAL = new Date().toLocaleDateString("en-CA");

const applicationSchema = z.object({
  instrumentId: z.string().min(1, "Please select an instrument."),
  type: z.string().min(1, "Please select an application type."),
  preferredDate: z
    .string()
    .min(1, "Please select a preferred inspection date.")
    .refine((val) => val >= TODAY_LOCAL, "Preferred inspection date cannot be in the past."),
  inspectionAddress: z
    .string()
    .trim()
    .min(5, "Please provide the complete inspection address."),
  remarks: z.string().optional(),
});

export default function NewApplication() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [instruments, setInstruments] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);

  const preselectedType = searchParams.get("type") || "Initial Verification";
  const preselectedSerial = searchParams.get("serial") || "";

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      instrumentId: "",
      type: preselectedType,
      preferredDate: "",
      inspectionAddress: "",
      remarks: "",
    },
  });

  const selectedInstrumentId = watch("instrumentId");

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get("/instruments/")
      .then((res) => {
        if (cancelled) return;
        const list = res.data || [];
        setInstruments(list);
        if (preselectedSerial) {
          const match = list.find(
            (item) => item.serial?.toLowerCase() === preselectedSerial.toLowerCase()
          );
          if (match) {
            setValue("instrumentId", match.id);
            if (match.location) setValue("inspectionAddress", match.location);
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [preselectedSerial, setValue]);

  const selectedInstrument = instruments.find(
    (item) => item.id === selectedInstrumentId
  );

  const handleDocuments = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setServerError("Each document must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }
    setDocuments(files);
    setServerError("");
  };

  const onSubmit = async (values) => {
    setServerError("");
    const payload = new FormData();
    payload.append("instrumentId", values.instrumentId);
    payload.append("type", values.type);
    payload.append("preferredDate", values.preferredDate);
    payload.append("inspectionAddress", values.inspectionAddress.trim());
    payload.append("remarks", (values.remarks || "").trim());
    documents.forEach((file) => payload.append("documents", file));

    try {
      await apiClient.post("/applications/", payload);
      setSuccess(true);
      setTimeout(() => {
        navigate("/applicant/applications");
      }, 1000);
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Failed to submit application."));
    }
  };

  const firstError =
    serverError ||
    errors.instrumentId?.message ||
    errors.preferredDate?.message ||
    errors.inspectionAddress?.message;

  return (
    <div className="p-5 sm:p-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/applicant/dashboard"
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-800"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <ClipboardList className="mt-0.5 shrink-0 text-blue-800" size={22} />
          <div>
            <p className="text-sm font-semibold text-blue-950">Before submitting</p>
            <p className="mt-1 text-xs leading-5 text-blue-800">
              Ensure that your instrument is registered and that the inspection
              location and preferred date are correct.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-7 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
        >
          {firstError && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} />
              {firstError}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle2 size={18} />
              Application submitted successfully. Redirecting...
            </div>
          )}

          <section>
            <h2 className="border-b pb-3 font-bold text-gray-900">
              01. Select Instrument
            </h2>

            {instruments.length > 0 ? (
              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Registered Instrument *
                </label>

                <select
                  {...register("instrumentId")}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-700"
                >
                  <option value="">Select an instrument</option>
                  {instruments.map((instrument) => (
                    <option key={instrument.id} value={instrument.id}>
                      {instrument.name} — {instrument.serial}
                    </option>
                  ))}
                </select>

                {selectedInstrument && (
                  <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <p className="text-sm font-semibold text-gray-800">
                      Selected Instrument Details
                    </p>
                    <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                      <p>
                        <span className="text-gray-500">Make:</span>{" "}
                        {selectedInstrument.make}
                      </p>
                      <p>
                        <span className="text-gray-500">Model:</span>{" "}
                        {selectedInstrument.model}
                      </p>
                      <p>
                        <span className="text-gray-500">Serial:</span>{" "}
                        {selectedInstrument.serial}
                      </p>
                      <p>
                        <span className="text-gray-500">Capacity:</span>{" "}
                        {selectedInstrument.capacity} {selectedInstrument.unit}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-900">
                  No registered instruments found
                </p>
                <p className="mt-1 text-xs text-amber-800">
                  Register an instrument before submitting a verification request.
                </p>
                <Link
                  to="/applicant/instruments/new"
                  className="mt-3 inline-block text-sm font-semibold text-blue-800 hover:underline"
                >
                  Register an instrument →
                </Link>
              </div>
            )}
          </section>

          <section>
            <h2 className="border-b pb-3 font-bold text-gray-900">
              02. Application Information
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Application Type *
                </label>
                <select
                  {...register("type")}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-700"
                >
                  <option value="Initial Verification">Initial Verification</option>
                  <option value="Renewal Verification">Renewal Verification</option>
                  <option value="Re-verification">Re-verification</option>
                  <option value="Verification after Repair">
                    Verification after Repair
                  </option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Preferred Inspection Date *
                </label>
                <input
                  type="date"
                  {...register("preferredDate")}
                  min={TODAY_LOCAL}
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700 sm:max-w-sm"
                />
                <p className="mt-2 text-xs text-gray-500">
                  This is a preferred date, not a confirmed inspection appointment.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Inspection Address *
                </label>
                <textarea
                  {...register("inspectionAddress")}
                  rows={3}
                  placeholder="Enter the complete address where inspection is requested"
                  className="w-full resize-none rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Additional Remarks
                </label>
                <textarea
                  {...register("remarks")}
                  rows={3}
                  placeholder="Provide any additional information (optional)"
                  className="w-full resize-none rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700"
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="border-b pb-3 font-bold text-gray-900">
              03. Supporting Documents
            </h2>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Upload Documents
              </label>

              <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center transition hover:border-blue-500 hover:bg-blue-50">
                <Upload className="text-blue-800" size={28} />
                <span className="mt-3 text-sm font-semibold text-gray-800">
                  Click to select supporting documents
                </span>
                <span className="mt-1 text-xs text-gray-500">
                  PDF, JPG or PNG · Maximum 5 MB per file
                </span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleDocuments}
                  className="hidden"
                />
              </label>

              {documents.length > 0 && (
                <div className="mt-4 space-y-2">
                  {documents.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <FileText className="shrink-0 text-blue-800" size={19} />
                      <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                        {file.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {(file.size / 1024).toFixed(0)} KB
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-3 text-xs text-gray-500">
                Uploaded documents (PDF, JPG, PNG up to 5 MB each) are saved to the server with your application.
              </p>
            </div>
          </section>

          <div className="flex flex-col-reverse justify-end gap-3 border-t pt-6 sm:flex-row">
            <Link
              to="/applicant/dashboard"
              className="rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={success || isSubmitting || instruments.length === 0}
              className="rounded-lg bg-blue-900 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
