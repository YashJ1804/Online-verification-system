
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Scale,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import apiClient, { getApiErrorMessage } from "../../api/client";

const TODAY_ISO = new Date().toISOString().split("T")[0];

const initialForm = {
  name: "",
  category: "",
  make: "",
  model: "",
  serial: "",
  capacity: "",
  unit: "",
  location: "",
  lastVerificationDate: "",
};

export default function RegisterInstrument() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const requiredFields = [
      "name",
      "category",
      "make",
      "model",
      "serial",
      "capacity",
      "unit",
      "location",
    ];

    if (requiredFields.some((field) => !String(form[field]).trim())) {
      setError("Please complete all required fields.");
      return;
    }

    if (Number(form.capacity) <= 0 || !Number.isFinite(Number(form.capacity))) {
      setError("Please enter a valid instrument capacity.");
      return;
    }

    try {
      await apiClient.post("/instruments/", {
        ...form,
        make: form.make.trim(),
        model: form.model.trim(),
        serial: form.serial.trim(),
        location: form.location.trim(),
        capacity: Number(form.capacity),
        lastVerificationDate: form.lastVerificationDate || null,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate("/applicant/instruments");
      }, 1000);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to register instrument."));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-5 py-5 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <Link
            to="/applicant/instruments"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-800"
          >
            <ArrowLeft size={16} />
            Back to My Instruments
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Register New Instrument
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Enter the details of the weighing or measuring instrument.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-5 sm:p-8">
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <Scale className="mt-0.5 shrink-0 text-blue-800" size={22} />
          <div>
            <p className="text-sm font-semibold text-blue-950">
              Instrument information
            </p>
            <p className="mt-1 text-xs leading-5 text-blue-800">
              Provide accurate details as they may be used during the verification
              and inspection process.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
        >
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle2 size={18} />
              Instrument registered successfully. Redirecting...
            </div>
          )}

          <section>
            <h2 className="border-b pb-3 font-bold text-gray-900">
              01. Instrument Details
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Instrument Name *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Digital Weighing Scale"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Instrument Category *
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-700"
                  required
                >
                  <option value="">Select category</option>
                  <option value="Weighing Instrument">Weighing Instrument</option>
                  <option value="Measuring Instrument">Measuring Instrument</option>
                  <option value="Weighbridge">Weighbridge</option>
                  <option value="Fuel Measuring Device">Fuel Measuring Device</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Manufacturer / Make *
                </label>
                <input
                  name="make"
                  value={form.make}
                  onChange={handleChange}
                  placeholder="e.g. Essae"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Model Number *
                </label>
                <input
                  name="model"
                  value={form.model}
                  onChange={handleChange}
                  placeholder="Enter model number"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Serial Number *
                </label>
                <input
                  name="serial"
                  value={form.serial}
                  onChange={handleChange}
                  placeholder="Enter unique serial number"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700"
                  required
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="border-b pb-3 font-bold text-gray-900">
              02. Measurement Specifications
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Maximum Capacity *
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  min="0.01"
                  step="any"
                  placeholder="e.g. 1000"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Measurement Unit *
                </label>
                <select
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-700"
                  required
                >
                  <option value="">Select unit</option>
                  <option value="mg">Milligram (mg)</option>
                  <option value="g">Gram (g)</option>
                  <option value="kg">Kilogram (kg)</option>
                  <option value="tonne">Tonne</option>
                  <option value="mm">Millimetre (mm)</option>
                  <option value="cm">Centimetre (cm)</option>
                  <option value="m">Metre (m)</option>
                  <option value="L">Litre (L)</option>
                  <option value="mL">Millilitre (mL)</option>
                </select>
              </div>
            </div>
          </section>

          <section>
            <h2 className="border-b pb-3 font-bold text-gray-900">
              03. Location and Verification
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Installation / Business Location *
                </label>
                <textarea
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Enter the complete location where the instrument is installed"
                  className="w-full resize-none rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Last Verification Date
                </label>
                <input
                  type="date"
                  name="lastVerificationDate"
                  value={form.lastVerificationDate}
                  onChange={handleChange}
                  max={TODAY_ISO}
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-700 sm:max-w-sm"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Leave blank if this instrument has never been verified.
                </p>
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse justify-end gap-3 border-t pt-6 sm:flex-row">
            <Link
              to="/applicant/instruments"
              className="rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={success}
              className="rounded-lg bg-blue-900 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Save Instrument
            </button>
          </div>
        </form>

        <p className="mt-5 text-center text-xs text-gray-400">
          OVS Applicant Portal · Instrument Registration
        </p>
      </main>
    </div>
  );
}
