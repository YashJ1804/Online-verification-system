
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Scale,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.email || !form.password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)

    const result = await login(form.email, form.password)

    if (result.success) {
      const role = result.user.role
      navigate(
        role === 'admin'
          ? '/admin/dashboard'
          : role === 'inspector'
          ? '/inspector/dashboard'
          : '/applicant/dashboard'
      )
    } else {
      setError(result.message)
    }

    setLoading(false)
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[#123B64] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />

        <Link to="/" className="relative flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-3">
            <Scale size={27} />
          </div>
          <div>
            <p className="text-2xl font-extrabold">OVS.</p>
            <p className="text-[9px] tracking-[2px] text-blue-200">
              ONLINE VERIFICATION SYSTEM
            </p>
          </div>
        </Link>

        <div className="relative max-w-lg">
          <div className="mb-7 inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-blue-100">
            <ShieldCheck size={15} className="mr-2" />
            SECURE PORTAL ACCESS
          </div>

          <h1 className="text-5xl font-extrabold leading-tight">
            Welcome back to a simpler verification experience.
          </h1>

          <p className="mt-7 leading-8 text-blue-100">
            Manage your instruments, submit verification applications
            and access your digital certificate records through OVS.
          </p>

          <div className="mt-12 space-y-5">
            {[
              'Manage your instrument records',
              'Track application progress',
              'Access digital certificates',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-blue-100">
                <ShieldCheck size={18} />
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-blue-200">
          © 2026 OVS. Academic demonstration project.
        </p>
      </div>

      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-12 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-[#123B64] p-3 text-white">
              <Scale size={24} />
            </div>
            <span className="text-2xl font-extrabold text-[#123B64]">OVS.</span>
          </Link>

          <div className="mb-9">
            <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
              Welcome back
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#123B64]">
              Sign in to your account
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Enter your credentials to access your OVS dashboard.
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-slate-300 py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-slate-300 py-3.5 pl-12 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#123B64] py-4 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-blue-700 hover:text-blue-900">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
