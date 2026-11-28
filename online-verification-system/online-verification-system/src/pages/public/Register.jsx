import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Scale,
  UserRound,
  Mail,
  Phone,
  Lock,
  Building2,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Please enter your full name.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    phone: z.string().regex(/^[0-9]{10}$/, 'Enter a valid 10-digit phone number.'),
    businessName: z.string().trim().min(2, 'Please enter your business or organization name.'),
    password: z.string().min(8, 'Password must contain at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

export default function Register() {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      businessName: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (values) => {
    setServerError('')
    const result = await registerUser(values)
    if (result.success) {
      navigate('/applicant/dashboard')
    } else {
      setServerError(result.message)
    }
  }

  const firstError =
    serverError ||
    errors.name?.message ||
    errors.email?.message ||
    errors.phone?.message ||
    errors.businessName?.message ||
    errors.password?.message ||
    errors.confirmPassword?.message

  const fields = [
    { name: 'name', label: 'Full Name', placeholder: 'Enter your full name', icon: UserRound, type: 'text' },
    { name: 'email', label: 'Email Address', placeholder: 'name@example.com', icon: Mail, type: 'email' },
    { name: 'phone', label: 'Phone Number', placeholder: '10-digit mobile number', icon: Phone, type: 'tel' },
    { name: 'businessName', label: 'Business / Organization', placeholder: 'Enter business name', icon: Building2, type: 'text' },
  ]

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="hidden bg-[#123B64] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-3">
            <Scale size={27} />
          </div>
          <div>
            <p className="text-2xl font-extrabold">OVS.</p>
            <p className="text-[9px] tracking-[2px] text-blue-200">ONLINE VERIFICATION SYSTEM</p>
          </div>
        </Link>

        <div className="max-w-lg">
          <div className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-blue-100">
            <ShieldCheck size={15} className="mr-2" />
            APPLICANT REGISTRATION
          </div>
          <h1 className="mt-7 text-5xl font-extrabold leading-tight">
            Begin your digital verification journey.
          </h1>
          <p className="mt-7 leading-8 text-blue-100">
            Create your applicant account to register instruments,
            submit verification applications and manage your certificate records.
          </p>
          <div className="mt-12 space-y-5 text-sm text-blue-100">
            <p>✓ Easy online registration</p>
            <p>✓ Centralized instrument records</p>
            <p>✓ Convenient application tracking</p>
          </div>
        </div>

        <p className="text-xs text-blue-200">© 2026 OVS. Online Verification System.</p>
      </div>

      <div className="flex items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-lg">
          <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-[#123B64] p-3 text-white">
              <Scale size={24} />
            </div>
            <span className="text-2xl font-extrabold text-[#123B64]">OVS.</span>
          </Link>

          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
              Create account
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#123B64]">
              Applicant registration
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Enter your details to create your OVS account.
            </p>
          </div>

          {firstError && (
            <div className="mt-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} />
              {firstError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              {fields.map(({ name, label, placeholder, icon: Icon, type }) => (
                <div key={name}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {label}
                  </label>
                  <div className="relative">
                    <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type={type}
                      {...register(name)}
                      placeholder={placeholder}
                      className="w-full rounded-lg border border-slate-300 py-3.5 pl-11 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border border-slate-300 py-3.5 pl-11 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Confirm Password
              </label>
              <input
                type="password"
                {...register('confirmPassword')}
                placeholder="Re-enter your password"
                className="w-full rounded-lg border border-slate-300 px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#123B64] py-4 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'} <ArrowRight size={18} />
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-blue-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
