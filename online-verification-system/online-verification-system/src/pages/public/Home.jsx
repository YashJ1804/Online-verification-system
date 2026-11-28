
import { useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient, { getApiErrorMessage } from '../../api/client'
import StatusTimeline from '../../components/StatusTimeline'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  Scale,
  Ruler,
  ClipboardCheck,
  FileCheck,
  Search,
  Menu,
  X,
  Clock3,
  BadgeCheck,
  Building2,
  FileText,
  CalendarDays,
  ChevronDown,
  Landmark,
  Phone,
  Mail,
  MapPin,
  Activity,
  LockKeyhole,
} from 'lucide-react'

const services = [
  {
    icon: Scale,
    title: 'Weighing Instrument Verification',
    description:
      'Verification services for electronic scales, platform scales, weighbridges and other weighing equipment.',
    tag: 'Weight measurement',
  },
  {
    icon: Ruler,
    title: 'Measuring Instrument Verification',
    description:
      'Verification of measuring devices used for commercial and industrial measurement applications.',
    tag: 'Length & measurement',
  },
  {
    icon: FileCheck,
    title: 'Digital Certification',
    description:
      'Access verification records and download digitally generated demonstration certificates.',
    tag: 'Digital documentation',
  },
]

const instruments = [
  { icon: Scale, name: 'Electronic Weighing Scales', detail: 'Digital and commercial scales' },
  { icon: Building2, name: 'Industrial Weighbridges', detail: 'Heavy-duty weighing systems' },
  { icon: Activity, name: 'Platform Scales', detail: 'Industrial and warehouse scales' },
  { icon: Ruler, name: 'Length Measuring Devices', detail: 'Length and distance instruments' },
]

const steps = [
  {
    number: '01',
    icon: LockKeyhole,
    title: 'Create an Account',
    description: 'Register yourself as an applicant and access the online verification portal.',
  },
  {
    number: '02',
    icon: ClipboardCheck,
    title: 'Submit Application',
    description: 'Register your instrument, complete the application and upload supporting documents.',
  },
  {
    number: '03',
    icon: CalendarDays,
    title: 'Inspection & Verification',
    description: 'Track your application and view the inspection schedule assigned by the administrator.',
  },
  {
    number: '04',
    icon: BadgeCheck,
    title: 'Receive Certificate',
    description: 'Access your verification result and download the generated certificate.',
  },
]

const faqs = [
  {
    question: 'What is instrument verification?',
    answer:
      'Instrument verification is the process of examining and testing a weighing or measuring instrument to determine whether it meets the applicable measurement requirements.',
  },
  {
    question: 'Who can submit a verification application?',
    answer:
      'Individuals, shop owners, businesses and other applicants can register on the portal and submit a verification request for their instruments.',
  },
  {
    question: 'How can I track my application?',
    answer:
      'Use the application reference number in the application tracking section to view the current status of your submitted application.',
  },
  {
    question: 'Can I download my verification certificate?',
    answer:
      'Yes. Once an application has been approved and a certificate has been generated, the applicant can access it through the My Certificates section.',
  },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    ['Home', '#home'],
    ['About', '#about'],
    ['Services', '#services'],
    ['Instruments', '#instruments'],
    ['How It Works', '#process'],
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <a href="#home" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#123B64] text-white">
            <Scale size={23} strokeWidth={2.2} />
          </div>
          <div>
            <div className="text-[23px] font-extrabold tracking-tight text-[#123B64]">
              OVS<span className="text-blue-600">.</span>
            </div>
            <div className="-mt-1 text-[9px] font-semibold tracking-[1.5px] text-slate-500">
              ONLINE VERIFICATION SYSTEM
            </div>
          </div>
        </a>

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              className="text-sm font-medium text-slate-600 transition hover:text-blue-700"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/verify"
            className="px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
          >
            Verify Certificate
          </Link>
          <Link
            to="/login"
            className="px-4 py-2.5 text-sm font-semibold text-[#123B64] transition hover:text-blue-700"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="flex items-center gap-2 rounded-lg bg-[#123B64] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            Get Started <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-4">
            {links.map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-slate-700"
              >
                {label}
              </a>
            ))}
            <a href="/login" className="font-semibold text-blue-700">
              Sign in
            </a>
            <a
              href="/register"
              className="rounded-lg bg-[#123B64] px-4 py-3 text-center font-semibold text-white"
            >
              Get Started
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}

function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-[#F4F7FB]">
      <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-100/50 blur-3xl" />
      <div className="absolute -bottom-48 left-0 h-[400px] w-[400px] rounded-full bg-sky-100/50 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-28">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-xs font-bold tracking-wide text-blue-800 shadow-sm">
            <ShieldCheck size={15} />
            DIGITAL VERIFICATION SERVICES
          </div>

          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.15] tracking-tight text-[#123B64] sm:text-5xl lg:text-[62px]">
            Accuracy you can trust.
            <span className="block text-blue-600">Verification made simple.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            A unified digital platform to register weighing and measuring
            instruments, submit verification applications and access
            certification records — all in one place.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="/register"
              className="inline-flex items-center justify-center gap-3 rounded-lg bg-[#123B64] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-blue-800"
            >
              Apply for Verification <ArrowRight size={18} />
            </a>
            <a
              href="#process"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-7 py-4 text-sm font-bold text-[#123B64] transition hover:border-blue-400 hover:bg-blue-50"
            >
              Explore How It Works
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-green-600" />
              Online applications
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-green-600" />
              Digital records
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-green-600" />
              Easy tracking
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[550px]">
          <div className="absolute -inset-5 rounded-[32px] bg-blue-200/40 blur-2xl" />
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-blue-950/10 sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                  Verification portal
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#123B64]">
                  Application Overview
                </h3>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <ClipboardCheck size={25} />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { label: 'Submitted', value: '128', color: 'bg-blue-50 text-blue-700', icon: FileText },
                { label: 'Under Review', value: '34', color: 'bg-amber-50 text-amber-700', icon: Clock3 },
                { label: 'Verified', value: '86', color: 'bg-green-50 text-green-700', icon: BadgeCheck },
                { label: 'Certificates', value: '72', color: 'bg-violet-50 text-violet-700', icon: FileCheck },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-slate-100 p-4">
                  <div className={`mb-4 inline-flex rounded-lg p-2 ${item.color}`}>
                    <item.icon size={19} />
                  </div>
                  <p className="text-2xl font-extrabold text-[#123B64]">{item.value}</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl bg-[#F4F7FB] p-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-bold text-[#123B64]">Recent activity</span>
                <span className="text-xs font-medium text-blue-700">Demo data</span>
              </div>

              {[
                ['OVS-2026-0012', 'Application submitted', 'bg-blue-500'],
                ['OVS-2026-0011', 'Inspection scheduled', 'bg-amber-500'],
                ['OVS-2026-0010', 'Certificate generated', 'bg-green-500'],
              ].map(([id, status, color]) => (
                <div key={id} className="flex items-center gap-3 border-b border-slate-200/70 py-3 last:border-0 last:pb-0">
                  <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-700">{id}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{status}</p>
                  </div>
                  <ArrowUpRight size={16} className="text-slate-400" />
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#123B64] p-4 text-white">
              <div className="rounded-lg bg-white/15 p-2">
                <ShieldCheck size={22} />
              </div>
              <div>
                <p className="text-sm font-bold">A simpler verification journey</p>
                <p className="mt-1 text-xs text-blue-100">One platform. Complete visibility.</p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
            <div className="rounded-lg bg-green-50 p-2 text-green-700">
              <BadgeCheck size={23} />
            </div>
            <div>
              <p className="text-sm font-bold text-[#123B64]">Digital certificates</p>
              <p className="text-xs text-slate-500">Accessible in one place</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function TrustBar() {
  const items = [
    { icon: ShieldCheck, title: 'Transparent Process', text: 'Clear application stages' },
    { icon: Clock3, title: 'Convenient Access', text: 'Online service availability' },
    { icon: FileCheck, title: 'Digital Records', text: 'Organized documentation' },
    { icon: BadgeCheck, title: 'Easy Tracking', text: 'Application status visibility' },
  ]

  return (
    <section className="border-y border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {items.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Icon size={22} />
            </div>
            <div>
              <p className="text-sm font-bold text-[#123B64]">{title}</p>
              <p className="mt-1 text-xs text-slate-500">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="bg-white py-20 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2 lg:px-8">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[2px] text-blue-700">
            About the platform
          </p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#123B64] sm:text-4xl">
            Bringing instrument verification into the digital era.
          </h2>
          <p className="mt-6 leading-8 text-slate-600">
            OVS is designed to simplify the process of applying for
            verification of weighing and measuring instruments. It provides
            applicants with a structured digital experience and helps
            administrators manage applications, inspections and certification
            records from a unified interface.
          </p>

          <div className="mt-8 space-y-4">
            {[
              'Simplified online application submission',
              'Centralized instrument and document records',
              'Structured inspection and verification workflow',
              'Accessible digital certificate records',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm font-medium text-slate-700">
                <CheckCircle2 size={19} className="shrink-0 text-green-600" />
                {item}
              </div>
            ))}
          </div>

          <a href="#services" className="mt-9 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900">
            Explore our services <ArrowRight size={17} />
          </a>
        </div>

        <div className="relative rounded-3xl bg-[#123B64] p-7 text-white sm:p-10">
          <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-blue-400/10 blur-3xl" />
          <div className="relative">
            <div className="mb-8 inline-flex rounded-2xl bg-white/10 p-4">
              <Landmark size={36} />
            </div>
            <h3 className="text-2xl font-bold">A unified verification experience</h3>
            <p className="mt-4 leading-7 text-blue-100">
              From initial instrument registration to the final certificate
              record, every stage is designed to be accessible, traceable and
              organized.
            </p>
            <div className="mt-9 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-2xl font-extrabold">01</p>
                <p className="mt-2 text-xs text-blue-100">Applicant portal</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-2xl font-extrabold">02</p>
                <p className="mt-2 text-xs text-blue-100">Administration portal</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-2xl font-extrabold">03</p>
                <p className="mt-2 text-xs text-blue-100">Digital applications</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-2xl font-extrabold">04</p>
                <p className="mt-2 text-xs text-blue-100">Certificate records</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section id="services" className="bg-[#F4F7FB] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[2px] text-blue-700">
            Our services
          </p>
          <h2 className="mt-4 text-3xl font-extrabold text-[#123B64] sm:text-4xl">
            Verification services in one place
          </h2>
          <p className="mt-4 leading-7 text-slate-600">
            Access the services you need through a simple and organized online platform.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {services.map(({ icon: Icon, title, description, tag }) => (
            <div key={title} className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-950/5">
              <div className="inline-flex rounded-xl bg-blue-50 p-4 text-blue-700 transition group-hover:bg-[#123B64] group-hover:text-white">
                <Icon size={27} />
              </div>
              <p className="mt-6 text-xs font-bold uppercase tracking-wide text-blue-700">{tag}</p>
              <h3 className="mt-2 text-xl font-bold leading-snug text-[#123B64]">{title}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-600">{description}</p>
              <a href="/register" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-blue-700">
                Get started <ArrowUpRight size={16} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Instruments() {
  return (
    <section id="instruments" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[2px] text-blue-700">
              Instrument categories
            </p>
            <h2 className="mt-4 text-3xl font-extrabold text-[#123B64] sm:text-4xl">
              Instruments we support
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-slate-600">
              Register different types of weighing and measuring instruments for verification.
            </p>
          </div>
          <a href="/register" className="inline-flex items-center gap-2 text-sm font-bold text-blue-700">
            Register an instrument <ArrowRight size={17} />
          </a>
        </div>

        <div className="mt-11 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {instruments.map(({ icon: Icon, name, detail }) => (
            <div key={name} className="rounded-2xl border border-slate-200 p-6 transition hover:border-blue-300 hover:shadow-lg">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#123B64] text-white">
                <Icon size={26} />
              </div>
              <h3 className="mt-6 text-lg font-bold text-[#123B64]">{name}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Process() {
  return (
    <section id="process" className="bg-[#F4F7FB] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[2px] text-blue-700">
            Simple process
          </p>
          <h2 className="mt-4 text-3xl font-extrabold text-[#123B64] sm:text-4xl">
            How the verification process works
          </h2>
          <p className="mt-4 leading-7 text-slate-600">
            Four straightforward steps take you from registration to your certificate record.
          </p>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ number, icon: Icon, title, description }) => (
            <div key={number} className="relative rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="text-4xl font-extrabold text-blue-100">{number}</span>
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Icon size={23} />
                </div>
              </div>
              <h3 className="mt-7 text-lg font-bold text-[#123B64]">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function TrackApplication() {
  const [reference, setReference] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleTrack = async (e) => {
    e.preventDefault()
    const value = reference.trim().toUpperCase()

    if (!value) {
      setError('Please enter your application reference number.')
      setResult(null)
      return
    }

    const statusColors = {
      Approved: 'text-green-700 bg-green-50',
      'Inspection Scheduled': 'text-blue-700 bg-blue-50',
      'Under Review': 'text-amber-700 bg-amber-50',
      Rejected: 'text-red-700 bg-red-50',
      Pending: 'text-slate-700 bg-slate-100',
    }

    try {
      const res = await apiClient.get(`/track/${encodeURIComponent(value)}/`)
      const data = res.data
      setResult({
        reference: data.reference,
        status: data.status,
        instrument: data.instrument,
        date: data.submittedAt
          ? new Date(data.submittedAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })
          : '—',
        history: data.history || [],
        color: statusColors[data.status] || 'text-slate-700 bg-slate-100',
      })
      setError('')
    } catch (err) {
      setResult(null)
      setError(
        getApiErrorMessage(err, 'No matching application found. Try OVS-2026-0012.')
      )
    }
  }

  return (
    <section id="track" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-[#123B64]">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="p-8 text-white sm:p-12 lg:p-14">
              <div className="inline-flex rounded-xl bg-white/10 p-3">
                <Search size={25} />
              </div>
              <p className="mt-7 text-xs font-bold uppercase tracking-[2px] text-blue-200">
                Application tracking
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                Stay informed at every step.
              </h2>
              <p className="mt-5 max-w-md leading-7 text-blue-100">
                Enter your application reference number to view the latest status of your verification request.
              </p>
              <div className="mt-8 flex items-center gap-2 text-sm text-blue-100">
                <ShieldCheck size={18} />
                Simple and convenient tracking
              </div>
            </div>

            <div className="bg-white p-8 sm:p-12 lg:p-14">
              <h3 className="text-xl font-bold text-[#123B64]">Track your application</h3>
              <p className="mt-2 text-sm text-slate-500">
                Enter the reference ID received after submission.
              </p>

              <form onSubmit={handleTrack} className="mt-7">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Application Reference Number
                </label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="e.g. OVS-2026-0012"
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                  <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#123B64] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-800">
                    Track <ArrowRight size={17} />
                  </button>
                </div>
              </form>

              {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}

              {result && (
                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-bold text-[#123B64]">{result.reference}</span>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${result.color}`}>
                      {result.status}
                    </span>
                  </div>
                  <p className="mt-4 text-sm text-slate-600">{result.instrument}</p>
                  <p className="mt-2 text-xs text-slate-400">Application date: {result.date}</p>
                  {result.history?.length > 0 && (
                    <div className="mt-5 border-t border-slate-200 pt-4">
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Verification Timeline
                      </p>
                      <StatusTimeline history={result.history} />
                    </div>
                  )}
                </div>
              )}

              <p className="mt-5 text-xs text-slate-400">
                Enter the reference ID shown in your application confirmation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FAQ() {
  const [open, setOpen] = useState(0)

  return (
    <section className="bg-[#F4F7FB] py-20 lg:py-24">
      <div className="mx-auto max-w-3xl px-5">
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[2px] text-blue-700">
            Help & support
          </p>
          <h2 className="mt-4 text-3xl font-extrabold text-[#123B64] sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-11 space-y-3">
          {faqs.map((faq, index) => (
            <div key={faq.question} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <button
                onClick={() => setOpen(open === index ? -1 : index)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left"
              >
                <span className="text-sm font-bold text-[#123B64]">{faq.question}</span>
                <ChevronDown
                  size={19}
                  className={`shrink-0 text-slate-500 transition ${open === index ? 'rotate-180' : ''}`}
                />
              </button>
              {open === index && (
                <div className="border-t border-slate-100 px-5 py-5 text-sm leading-7 text-slate-600">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-[#0B2743] text-white">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <Scale size={24} />
              </div>
              <div>
                <p className="text-2xl font-extrabold">OVS.</p>
                <p className="text-[9px] font-semibold tracking-[1.5px] text-blue-200">
                  ONLINE VERIFICATION SYSTEM
                </p>
              </div>
            </div>
            <p className="mt-6 max-w-sm text-sm leading-7 text-blue-200">
              A digital demonstration platform designed to simplify instrument registration, verification application management and certificate records.
            </p>
          </div>

          <div>
            <h4 className="font-bold">Quick Links</h4>
            <div className="mt-5 flex flex-col gap-3 text-sm text-blue-200">
              <a href="#home" className="hover:text-white">Home</a>
              <a href="#about" className="hover:text-white">About Us</a>
              <a href="#services" className="hover:text-white">Services</a>
              <a href="#process" className="hover:text-white">How It Works</a>
            </div>
          </div>

          <div>
            <h4 className="font-bold">Applicant</h4>
            <div className="mt-5 flex flex-col gap-3 text-sm text-blue-200">
              <a href="/register" className="hover:text-white">Register</a>
              <a href="/login" className="hover:text-white">Sign In</a>
              <a href="#track" className="hover:text-white">Track Application</a>
              <a href="/login" className="hover:text-white">Certificates</a>
            </div>
          </div>

          <div>
            <h4 className="font-bold">Contact</h4>
            <div className="mt-5 space-y-4 text-sm text-blue-200">
              <p className="flex items-start gap-3">
                <Mail size={17} className="mt-0.5 shrink-0" />
                support@ovs.demo
              </p>
              <p className="flex items-start gap-3">
                <Phone size={17} className="mt-0.5 shrink-0" />
                Demo support portal
              </p>
              <p className="flex items-start gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0" />
                Digital service platform
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-7 text-xs text-blue-200 sm:flex-row">
          <p>© 2026 OVS — Online Verification System. Academic demonstration project.</p>
          <p>Designed for transparent digital verification workflows.</p>
        </div>
      </div>
    </footer>
  )
}

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustBar />
        <About />
        <Services />
        <Instruments />
        <Process />
        <TrackApplication />
        <FAQ />
      </main>
      <Footer />
    </>
  )
}
