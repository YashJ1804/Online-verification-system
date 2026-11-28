
import { useEffect, useState } from "react";
import {
  Search,
  Award,
  Eye,
  X,
  Download,
  ShieldCheck,
  FileCheck,
} from "lucide-react";
import apiClient from "../../api/client";
import { downloadCertificatePdf } from "../../utils/certificatePdf";
const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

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

  const filteredCertificates = certificates.filter((certificate) => {
    const query = search.toLowerCase();

    return (
      certificate.certificateNumber?.toLowerCase().includes(query) ||
      certificate.referenceNumber?.toLowerCase().includes(query) ||
      certificate.applicantName?.toLowerCase().includes(query) ||
      certificate.instrumentName?.toLowerCase().includes(query)
    );
  });

  const downloadCertificate = (certificate) => {
    downloadCertificatePdf(certificate);
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Certificate Management
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          View and manage certificates issued for approved applications.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Total Certificates</p>
            <Award className="text-blue-600" size={20} />
          </div>
          <h3 className="text-2xl font-bold mt-3">
            {certificates.length}
          </h3>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Active Certificates</p>
            <ShieldCheck className="text-green-600" size={20} />
          </div>
          <h3 className="text-2xl font-bold mt-3">
            {certificates.filter((item) => item.status === "Active").length}
          </h3>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Issued Records</p>
            <FileCheck className="text-purple-600" size={20} />
          </div>
          <h3 className="text-2xl font-bold mt-3">
            {certificates.length}
          </h3>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-900">
              Issued Certificates
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {filteredCertificates.length} records found
            </p>
          </div>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search certificates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full md:w-72 pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Certificate Number</th>
                <th className="px-6 py-4">Applicant</th>
                <th className="px-6 py-4">Instrument</th>
                <th className="px-6 py-4">Issue Date</th>
                <th className="px-6 py-4">Valid Until</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredCertificates.length > 0 ? (
                filteredCertificates.map((certificate) => (
                  <tr
                    key={certificate.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-blue-700 text-sm">
                        {certificate.certificateNumber}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {certificate.referenceNumber}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-700">
                      {certificate.applicantName || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-800">
                        {certificate.instrumentName || "—"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {certificate.serialNumber || "—"}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(certificate.issueDate)}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(certificate.validUntil)}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelected(certificate)}
                          className="text-blue-600 hover:text-blue-800"
                          title="View certificate"
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          onClick={() => downloadCertificate(certificate)}
                          className="text-green-600 hover:text-green-800"
                          title="Download certificate"
                        >
                          <Download size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-14 text-slate-500 text-sm"
                  >
                    No certificates found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-slate-900">
                  Certificate Details
                </h3>
                <p className="text-sm text-blue-600 mt-1">
                  {selected.certificateNumber}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="text-center bg-blue-50 rounded-xl p-5">
                <Award className="mx-auto text-blue-600" size={36} />
                <h4 className="font-bold text-lg text-slate-900 mt-3">
                  Verification Certificate
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Online Verification System
                </p>
              </div>

              {[
                ["Certificate Number", selected.certificateNumber],
                ["Application Reference", selected.referenceNumber],
                ["Applicant", selected.applicantName],
                ["Instrument", selected.instrumentName],
                ["Instrument Type", selected.instrumentType],
                ["Serial Number", selected.serialNumber],
                ["Issue Date", formatDate(selected.issueDate)],
                ["Valid Until", formatDate(selected.validUntil)],
                ["Status", selected.status],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-100 pb-3"
                >
                  <span className="text-sm text-slate-500">{label}</span>
                  <span className="text-sm font-semibold text-slate-800 break-all">
                    {value || "—"}
                  </span>
                </div>
              ))}

              <p className="text-xs text-center text-slate-400">
                Demo certificate generated for academic project purposes.
              </p>

              <button
                onClick={() => downloadCertificate(selected)}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 text-sm font-semibold"
              >
                <Download size={17} />
                Download Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
