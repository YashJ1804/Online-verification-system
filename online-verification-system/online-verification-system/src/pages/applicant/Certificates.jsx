
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Award,
  Download,
  ShieldCheck,
  CalendarDays,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import apiClient from "../../api/client";
import { downloadCertificatePdf } from "../../utils/certificatePdf";

const getExpiryState = (validUntil) => {
  if (!validUntil) return { label: "Active", style: "bg-green-100 text-green-700", warn: false };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(`${validUntil}T00:00:00`);
  const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { label: "Expired", style: "bg-red-100 text-red-700", warn: true };
  }
  if (diffDays <= 30) {
    return { label: `Expiring in ${diffDays}d`, style: "bg-amber-100 text-amber-700", warn: true };
  }
  return { label: "Active", style: "bg-green-100 text-green-700", warn: false };
};

const Certificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get("/certificates/")
      .then((res) => {
        if (!cancelled) setCertificates(res.data || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCertificates = certificates.filter((certificate) =>
    [
      certificate.certificateNumber,
      certificate.referenceNumber,
      certificate.instrumentName,
      certificate.instrumentType,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const downloadCertificate = (certificate) => {
    downloadCertificatePdf(certificate);
  };

  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Certificates
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and download certificates issued for your verified instruments.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Certificates</p>
              <Award className="text-blue-600" size={22} />
            </div>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {certificates.length}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Active Certificates</p>
              <ShieldCheck className="text-green-600" size={22} />
            </div>
            <h2 className="mt-2 text-2xl font-bold text-green-600">
              {certificates.filter((c) => c.status === "Active").length}
            </h2>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                Issued Certificates
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Certificates issued after application approval.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search certificates..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {filteredCertificates.length === 0 ? (
            <div className="p-12 text-center">
              <AlertCircle
                size={36}
                className="mx-auto text-slate-300"
              />
              <h3 className="mt-3 font-semibold text-slate-700">
                No certificates available
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Your certificates will appear here once your applications are approved.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Certificate Number</th>
                    <th className="px-5 py-4">Instrument</th>
                    <th className="px-5 py-4">Issue Date</th>
                    <th className="px-5 py-4">Valid Until</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredCertificates.map((certificate) => {
                    const expiry = getExpiryState(certificate.validUntil);
                    return (
                    <tr key={certificate.id}>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-blue-700">
                        {certificate.certificateNumber}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {certificate.instrumentName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {certificate.instrumentType}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {certificate.issueDate}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {certificate.validUntil}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${expiry.style}`}>
                          {expiry.label}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => downloadCertificate(certificate)}
                            className="flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50"
                          >
                            <Download size={14} />
                            PDF
                          </button>
                          <Link
                            to={`/verify/${encodeURIComponent(certificate.certificateNumber)}`}
                            className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <ExternalLink size={14} />
                            Verify
                          </Link>
                          <Link
                            to={`/applicant/applications/new?serial=${encodeURIComponent(
                              certificate.serialNumber || ""
                            )}&type=Renewal%20Verification`}
                            className={`flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium ${
                              expiry.warn
                                ? "bg-amber-600 text-white hover:bg-amber-700"
                                : "border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            }`}
                          >
                            <RefreshCw size={14} />
                            Renew
                          </Link>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Certificates;
