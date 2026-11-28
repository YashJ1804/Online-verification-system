
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Search,
  Scale,
  MapPin,
  CalendarDays,
  ClipboardList,
} from "lucide-react";
import apiClient from "../../api/client";

function StatusBadge({ status }) {
  const styles = {
    Verified: "bg-green-50 text-green-700",
    Pending: "bg-amber-50 text-amber-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "Pending"}
    </span>
  );
}

export default function Instruments() {
  const [instruments, setInstruments] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get("/instruments/")
      .then((res) => {
        if (!cancelled) setInstruments(res.data || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredInstruments = useMemo(() => {
    const query = search.toLowerCase();

    return instruments.filter((item) =>
      [
        item.name,
        item.make,
        item.model,
        item.serial,
        item.location,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [instruments, search]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <Link
              to="/applicant/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-800"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">My Instruments</h1>
            <p className="mt-1 text-sm text-gray-500">
              View and manage your registered weighing and measuring instruments.
            </p>
          </div>

          <Link
            to="/applicant/instruments/new"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-900 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Plus size={17} />
            <span className="hidden sm:inline">Register Instrument</span>
            <span className="sm:hidden">Register</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-5 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Total Instruments</p>
            <p className="mt-2 text-3xl font-bold">{instruments.length}</p>
          </div>
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Verified</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {instruments.filter((item) => item.status === "Verified").length}
            </p>
          </div>
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Pending Verification</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {instruments.filter((item) => item.status === "Pending").length}
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-xl border bg-white">
          <div className="flex flex-col justify-between gap-4 border-b p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-gray-900">Registered Instruments</h2>
              <p className="mt-1 text-xs text-gray-500">
                {instruments.length} instrument(s) registered in your account
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search instruments..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {filteredInstruments.length > 0 ? (
            <div className="divide-y">
              {filteredInstruments.map((instrument) => (
                <div
                  key={instrument.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-900">
                      <Scale size={24} />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {instrument.name}
                        </h3>
                        <StatusBadge status={instrument.status} />
                      </div>

                      <p className="mt-1 text-sm text-gray-600">
                        {instrument.make} {instrument.model}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Serial No: {instrument.serial}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={14} />
                          {instrument.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={14} />
                          Last verification:{" "}
                          {instrument.lastVerificationDate || "Not provided"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-400">
                    Instrument ID: {instrument.id}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-14 text-center">
              <ClipboardList className="mx-auto text-gray-300" size={42} />
              <h3 className="mt-4 font-semibold text-gray-800">
                {search ? "No matching instruments" : "No instruments registered"}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {search
                  ? "Try another search term."
                  : "Register your first instrument to start the verification process."}
              </p>
              {!search && (
                <Link
                  to="/applicant/instruments/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  <Plus size={16} />
                  Register Instrument
                </Link>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
