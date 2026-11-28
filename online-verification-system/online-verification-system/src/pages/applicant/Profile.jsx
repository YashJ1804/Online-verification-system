
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ArrowLeft, UserRound, Mail, ShieldCheck, Save } from "lucide-react";

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [businessName, setBusinessName] = useState(user?.businessName || "");
  const [address, setAddress] = useState(user?.address || "");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      setMessage("Name cannot be empty.");
      return;
    }

    setSaving(true);
    const result = await updateUser({
      name: name.trim(),
      phone: phone.trim(),
      businessName: businessName.trim(),
      address: address.trim(),
    });
    setSaving(false);

    setMessage(
      result?.success
        ? "Profile updated successfully."
        : result?.message || "Failed to update profile."
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-5 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Link
            to="/applicant/dashboard"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-800"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and update your account information.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4 border-b pb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-900">
              <UserRound size={30} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {user?.name || "Applicant"}
              </h2>
              <p className="text-sm text-gray-500">Applicant Account</p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3">
                <UserRound size={18} className="text-gray-400" />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-transparent text-sm outline-none"
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                <Mail size={18} className="text-gray-400" />
                <span className="text-sm text-gray-600">
                  {user?.email || "Not available"}
                </span>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-700"
                placeholder="10-digit mobile number"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Business / Organization
              </label>
              <input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-700"
                placeholder="Business or organization name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Address
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-700"
                placeholder="Your business or inspection address"
              />
            </div>

            <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-4">
              <ShieldCheck className="text-blue-800" size={20} />
              <p className="text-sm text-blue-900">
                Your account role is Applicant.
              </p>
            </div>

            {message && (
              <p className="text-sm text-blue-700">{message}</p>
            )}

            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <p className="text-xs text-gray-400">
              Profile information is stored in the Django backend database.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
