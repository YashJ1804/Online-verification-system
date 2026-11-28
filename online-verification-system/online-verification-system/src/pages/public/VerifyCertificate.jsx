import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Scale,
  ShieldCheck,
  ShieldAlert,
  Search,
  CheckCircle2,
  XCircle,
  ArrowLeft,
} from "lucide-react";
import apiClient, { getApiErrorMessage } from "../../api/client";

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function VerifyCertificate() {
  const { certificateNumber } = useParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(certificateNumber || "");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const verifyCode = async (code) => {
    const trimmed = (code || "").trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get(`/verify/${encodeURIComponent(trimmed)}/`);
      setResult(res.data);
    } catch (err) {
      setResult(null);
      setError(getApiErrorMessage(err, `Certificate ${trimmed} is invalid or not found.`));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (certificateNumber) {
      setQuery(certificateNumber);
      verifyCode(certificateNumber);
    }
  }, [certificateNumber]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim().toUpperCase();
    if (!trimmed) return;
    navigate(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#123B64] hover:underline"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-blue-950/5 sm:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#123B64] text-white">
              <Scale size={22} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#123B64]">
                Certificate Verification Portal
              </h1>
              <p className="text-xs text-slate-500">
                Public authenticity check · No login required
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. OVS-CERT-2026-0010"
                className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#123B64] px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
            >
              {loading ? "Checking..." : "Verify"}
            </button>
          </form>

          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800">
              <XCircle size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Invalid Certificate</p>
                <p className="mt-1 text-sm">{error}</p>
              </div>
            </div>
          )}

          {result && (
            <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  {result.valid ? (
                    <ShieldCheck size={28} className="text-green-600" />
                  ) : (
                    <ShieldAlert size={28} className="text-amber-600" />
                  )}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Certificate Number
                    </p>
                    <p className="text-lg font-extrabold text-[#123B64]">
                      {result.certificateNumber}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                    result.valid
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {result.valid ? <CheckCircle2 size={15} /> : <ShieldAlert size={15} />}
                  {result.computedStatus}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["Application Reference", result.referenceNumber],
                  ["Issued To", result.applicantName],
                  ["Instrument", result.instrumentName],
                  ["Make & Model", `${result.make || ""} ${result.model || ""}`.trim()],
                  ["Serial Number", result.serialNumber],
                  ["Capacity", result.capacity],
                  ["Issue Date", formatDate(result.issueDate)],
                  ["Valid Until", formatDate(result.validUntil)],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-xl bg-white p-3.5 shadow-xs">
                    <p className="text-xs text-slate-500">{label}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{val || "—"}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="mt-6 text-xs text-slate-400">
            Enter the certificate number printed on your OVS verification certificate or scan its QR code.
          </p>
        </div>
      </div>
    </div>
  );
}

