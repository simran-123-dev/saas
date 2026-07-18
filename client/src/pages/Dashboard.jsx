import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../contexts/ThemeContext'
import toast from 'react-hot-toast'
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  CreditCard,
  Download,
  FileText,
  Filter,
  Gauge,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Moon,
  Plus,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  WandSparkles,
  Zap,
} from 'lucide-react'

const revenueData = [
  { month: 'Jan', revenue: 42000, subscriptions: 240, sales: 18000, growth: 18 },
  { month: 'Feb', revenue: 52000, subscriptions: 280, sales: 24000, growth: 21 },
  { month: 'Mar', revenue: 61000, subscriptions: 330, sales: 28000, growth: 25 },
  { month: 'Apr', revenue: 68000, subscriptions: 390, sales: 32000, growth: 29 },
  { month: 'May', revenue: 84000, subscriptions: 460, sales: 41000, growth: 36 },
  { month: 'Jun', revenue: 98000, subscriptions: 540, sales: 52000, growth: 42 },
  { month: 'Jul', revenue: 124000, subscriptions: 680, sales: 65000, growth: 48 },
]

const miniSeries = [
  [18, 22, 21, 29, 35, 38, 44],
  [14, 18, 25, 23, 31, 36, 42],
  [24, 20, 28, 34, 30, 42, 49],
  [8, 12, 16, 21, 25, 29, 35],
  [32, 36, 41, 46, 52, 58, 64],
  [4, 6, 8, 10, 13, 15, 18],
  [12, 11, 10, 9, 8, 7, 6],
  [18, 20, 24, 27, 31, 36, 41],
]

const analytics = [
  { label: 'Revenue', value: '$124.8K', change: '+14.2%', icon: CircleDollarSign, color: 'from-indigo-500 to-violet-600' },
  { label: 'Active Users', value: '18,420', change: '+9.8%', icon: Users, color: 'from-cyan-500 to-blue-500' },
  { label: 'Subscriptions', value: '6,842', change: '+12.4%', icon: CreditCard, color: 'from-violet-500 to-fuchsia-500' },
  { label: 'Growth', value: '48.6%', change: '+6.7%', icon: TrendingUp, color: 'from-emerald-400 to-cyan-500' },
  { label: 'MRR', value: '$82.3K', change: '+11.1%', icon: Gauge, color: 'from-blue-500 to-indigo-600' },
  { label: 'ARR', value: '$987K', change: '+18.9%', icon: ArrowUpRight, color: 'from-purple-500 to-pink-500' },
  { label: 'Churn Rate', value: '1.8%', change: '-0.7%', icon: TrendingDown, color: 'from-amber-400 to-orange-500' },
  { label: 'Active Teams', value: '842', change: '+7.5%', icon: ShieldCheck, color: 'from-sky-500 to-violet-500' },
]

const planBreakdown = [
  { name: 'Free', value: 24, color: '#94A3B8' },
  { name: 'Basic', value: 34, color: '#3B82F6' },
  { name: 'Pro', value: 31, color: '#8B5CF6' },
  { name: 'Enterprise', value: 11, color: '#F59E0B' },
]

const activities = [
  { title: 'Aarav Patel upgraded to Pro', time: '4 min ago', status: 'Upgrade', icon: Zap, color: 'text-violet-600 bg-violet-100' },
  { title: 'Invoice INV-4821 was paid', time: '18 min ago', status: 'Paid', icon: ReceiptText, color: 'text-emerald-600 bg-emerald-100' },
  { title: 'Clario Labs invited 8 members', time: '42 min ago', status: 'Team', icon: UserPlus, color: 'text-blue-600 bg-blue-100' },
  { title: 'Enterprise renewal scheduled', time: '1 hr ago', status: 'Renewal', icon: CalendarDays, color: 'text-amber-600 bg-amber-100' },
]

const customers = [
  { name: 'Simran Kaur', company: 'NexaCloud', plan: 'Pro', status: 'Active', revenue: '$2,999', avatar: 'SK' },
  { name: 'Rohan Mehta', company: 'OrbitOps', plan: 'Enterprise', status: 'Active', revenue: '$9,999', avatar: 'RM' },
  { name: 'Anika Rao', company: 'Clario Labs', plan: 'Basic', status: 'Trial', revenue: '$999', avatar: 'AR' },
  { name: 'Marcus Lee', company: 'PulseDesk', plan: 'Pro', status: 'Active', revenue: '$2,999', avatar: 'ML' },
  { name: 'Priya Sharma', company: 'Aster AI', plan: 'Free', status: 'Lead', revenue: '$0', avatar: 'PS' },
]

const notifications = [
  { title: 'New payment received', detail: '$2,999 from NexaCloud', badge: 'Payment' },
  { title: '14 new users joined', detail: 'Workspace activation is up 9%', badge: 'Users' },
  { title: '3 renewals due today', detail: 'Enterprise invoices need review', badge: 'Renewal' },
  { title: 'Invoice draft ready', detail: 'INV-4828 generated automatically', badge: 'Invoice' },
]

const calendarItems = [
  { date: '18 Jul', title: 'Enterprise renewal call', type: 'Meeting' },
  { date: '19 Jul', title: 'Invoices due for 12 accounts', type: 'Finance' },
  { date: '21 Jul', title: 'Pro plan lifecycle review', type: 'Growth' },
]

const quickActions = [
  { title: 'Create Subscription', icon: Plus, color: 'from-indigo-600 to-violet-600', action: 'plans' },
  { title: 'Invite Team', icon: UserPlus, color: 'from-cyan-500 to-blue-500', action: 'invite' },
  { title: 'Generate Invoice', icon: FileText, color: 'from-fuchsia-500 to-pink-500', action: 'invoice' },
  { title: 'Export Report', icon: Download, color: 'from-amber-400 to-orange-500', action: 'export' },
  { title: 'Manage Users', icon: Settings, color: 'from-sky-500 to-indigo-500', action: 'users' },
]

const sidebarItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Revenue', icon: CircleDollarSign },
  { label: 'Customers', icon: Users },
  { label: 'Invoices', icon: ReceiptText },
  { label: 'Settings', icon: Settings },
]

const cardVariants = {
  hidden: { opacity: 0, y: 28, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1 },
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const sectionMap = {
  Overview: 'dashboard-hero',
  Revenue: 'dashboard-charts',
  Customers: 'dashboard-customers',
  Automation: 'dashboard-actions',
  Invoices: 'dashboard-customers',
  Notifications: 'dashboard-notifications',
  Settings: 'dashboard-ai',
}

const downloadCsv = (filename, rows) => {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

const MiniTrend = ({ data, stroke }) => {
  const chartData = data.map((value, index) => ({ index, value }))

  return (
    <ResponsiveContainer width="100%" height={44}>
      <LineChart data={chartData}>
        <Line type="monotone" dataKey="value" stroke={stroke} strokeWidth={3} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}

const Dashboard = () => {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [customerQuery, setCustomerQuery] = useState('')
  const [globalQuery, setGlobalQuery] = useState('')
  const [activeSection, setActiveSection] = useState('Overview')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)
  const pageSize = 3
  const today = useMemo(() => new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date()), [])

  const firstName = user?.name?.split(' ')[0] || 'Simran'
  const visibleQuery = `${customerQuery} ${globalQuery}`.trim().toLowerCase()
  const filteredCustomers = customers.filter((customer) => {
    const matchesQuery = `${customer.name} ${customer.company} ${customer.plan} ${customer.status}`.toLowerCase().includes(visibleQuery)
    const matchesStatus = statusFilter === 'All' || customer.status === statusFilter
    return matchesQuery && matchesStatus
  })
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / pageSize))
  const paginatedCustomers = filteredCustomers.slice((page - 1) * pageSize, page * pageSize)

  const scrollToSection = (label) => {
    setActiveSection(label)
    document.getElementById(sectionMap[label])?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleExportReport = () => {
    downloadCsv('saas-dashboard-report.csv', [
      ['Metric', 'Value', 'Change'],
      ...analytics.map((item) => [item.label, item.value, item.change]),
      [],
      ['Customer', 'Company', 'Plan', 'Status', 'Revenue'],
      ...customers.map((customer) => [customer.name, customer.company, customer.plan, customer.status, customer.revenue]),
    ])
    toast.success('Dashboard report exported')
  }

  const handleQuickAction = (action) => {
    if (action.action === 'plans') {
      navigate('/plans')
      return
    }

    if (action.action === 'export') {
      handleExportReport()
      return
    }

    if (action.action === 'users') {
      navigate(user?.role === 'admin' || user?.role === 'super_admin' ? '/admin' : '/profile')
      return
    }

    const messages = {
      invite: 'Team invite flow is ready to connect to your backend',
      invoice: 'Invoice draft queued for generation',
    }
    toast.success(messages[action.action])
  }

  const cycleFilter = () => {
    const statuses = ['All', 'Active', 'Trial', 'Lead']
    const nextFilter = statuses[(statuses.indexOf(statusFilter) + 1) % statuses.length]
    setStatusFilter(nextFilter)
    setPage(1)
    toast.success(`Showing ${nextFilter.toLowerCase()} customers`)
  }

  return (
    <div className="relative -mx-4 -my-8 min-h-screen overflow-hidden bg-gradient-to-br from-sky-50 via-white to-violet-50 px-4 py-6 font-['Poppins',theme(fontFamily.sans)] text-slate-900 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.14)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />
      <div className="pointer-events-none absolute -left-24 top-20 h-80 w-80 animate-[float_10s_ease-in-out_infinite] rounded-full bg-gradient-to-br from-cyan-300/50 to-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-56 h-96 w-96 animate-[float_12s_ease-in-out_infinite_reverse] rounded-full bg-gradient-to-br from-violet-400/50 to-pink-300/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-64 left-1/2 h-80 w-80 animate-[float_13s_ease-in-out_infinite] rounded-full bg-gradient-to-br from-amber-200/45 to-indigo-300/20 blur-3xl" />

      <div className="relative mx-auto flex max-w-[1600px] gap-6">
        <motion.aside
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55 }}
          className={`sticky top-24 hidden h-[calc(100vh-7rem)] shrink-0 rounded-3xl border border-white/50 bg-white/70 p-4 shadow-2xl shadow-indigo-100/70 backdrop-blur-xl transition-all duration-500 xl:block ${sidebarCollapsed ? 'w-24' : 'w-72'}`}
        >
          <div className="mb-8 flex items-center justify-between">
            <div className={`flex items-center gap-3 overflow-hidden ${sidebarCollapsed ? 'justify-center' : ''}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-300/50">
                <Sparkles size={22} />
              </div>
              {!sidebarCollapsed && (
                <div>
                  <p className="text-lg font-black">SaaS Suite</p>
                  <p className="text-xs font-semibold text-slate-500">Enterprise OS</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="rounded-full bg-white p-2 text-slate-500 shadow-sm transition hover:scale-105 hover:text-indigo-600"
              aria-label="Toggle sidebar"
            >
              <Menu size={18} />
            </button>
          </div>

          <nav className="space-y-2">
            {sidebarItems.map((item, index) => (
              <button
                key={item.label}
                onClick={() => scrollToSection(item.label)}
                className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-all duration-300 ${
                  activeSection === item.label
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-300/50'
                    : 'text-slate-600 hover:bg-white hover:text-indigo-700 hover:shadow-lg hover:shadow-indigo-100'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
              >
                <item.icon size={20} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            ))}
          </nav>
        </motion.aside>

        <div className="min-w-0 flex-1">
          <motion.nav
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="sticky top-20 z-30 mb-8 rounded-b-3xl rounded-t-[2rem] border border-white/50 bg-white/75 px-4 py-4 shadow-2xl shadow-indigo-100/70 backdrop-blur-xl lg:px-6"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3 overflow-x-auto">
                {['Overview', 'Revenue', 'Customers', 'Automation'].map((item) => (
                  <button
                    key={item}
                    onClick={() => scrollToSection(item)}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ${
                      activeSection === item
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-300/50'
                        : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-700'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-white/60 bg-white/80 px-4 py-2.5 shadow-sm lg:w-72 lg:flex-none">
                  <Search size={18} className="text-slate-400" />
                  <input
                    value={globalQuery}
                    onChange={(event) => {
                      setGlobalQuery(event.target.value)
                      setPage(1)
                    }}
                    className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-slate-400"
                    placeholder="Search metrics, customers..."
                  />
                </div>
                <button
                  onClick={() => scrollToSection('Notifications')}
                  className="relative rounded-full bg-white p-3 text-slate-600 shadow-lg shadow-indigo-100 transition hover:scale-105 hover:text-indigo-600"
                  aria-label="View notifications"
                >
                  <Bell size={19} />
                  <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-pink-500 ring-2 ring-white" />
                </button>
                <button
                  onClick={toggleTheme}
                  className="rounded-full bg-white p-3 text-slate-600 shadow-lg shadow-indigo-100 transition hover:scale-105 hover:text-indigo-600"
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
                </button>
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-3 rounded-full bg-white py-1.5 pl-1.5 pr-4 shadow-lg shadow-indigo-100 transition hover:scale-[1.02]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-black text-white">
                    {firstName.charAt(0)}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-black">{firstName}</p>
                    <p className="text-xs text-slate-500">Admin</p>
                  </div>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>
              </div>
            </div>
          </motion.nav>

          <motion.section
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="mb-8 grid gap-6 xl:grid-cols-[1fr_390px]"
          >
            <motion.div
              variants={cardVariants}
              transition={{ duration: 0.55 }}
              id="dashboard-hero"
              className="scroll-mt-32 relative overflow-hidden rounded-3xl border border-white/50 bg-white/70 p-8 shadow-2xl shadow-indigo-100/70 backdrop-blur-xl"
            >
              <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-gradient-to-br from-indigo-400/25 to-pink-300/20 blur-3xl" />
              <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-indigo-600">{today}</p>
              <h1 className="text-4xl font-black tracking-normal sm:text-5xl">
                Good Morning <span aria-hidden="true">👋</span>
              </h1>
              <p className="mt-3 text-2xl font-bold text-slate-700">Welcome back, {firstName}</p>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                Build the business with calm precision. The numbers are moving in your favor today.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate('/plans')}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 font-black text-white shadow-xl shadow-indigo-400/30 transition hover:scale-105 hover:shadow-indigo-400/60"
                >
                  <Plus size={18} />
                  New subscription
                </button>
                <button
                  onClick={handleExportReport}
                  className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-6 py-3 font-black text-indigo-700 shadow-lg shadow-indigo-100 transition hover:scale-105"
                >
                  <Download size={18} />
                  Export report
                </button>
              </div>
            </motion.div>

            <motion.div
              id="dashboard-ai"
              variants={cardVariants}
              transition={{ duration: 0.55 }}
              className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 p-[1px] shadow-2xl shadow-violet-300/40"
            >
              <div className="h-full rounded-3xl bg-white/80 p-7 backdrop-blur-xl">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-3 text-white shadow-lg shadow-indigo-300/40">
                    <WandSparkles size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-black uppercase tracking-[0.18em] text-violet-600">AI Insights</p>
                    <h2 className="text-2xl font-black">Business pulse</h2>
                  </div>
                </div>
                <div className="space-y-4">
                  {[
                    'Revenue increased by 14% over the previous period.',
                    'Basic plan users are converting to Pro at a higher rate.',
                    'Churn risk detected in 3 enterprise accounts.',
                    'Predicted revenue: $142K by month end.',
                  ].map((insight) => (
                    <div key={insight} className="flex gap-3 rounded-2xl bg-white/80 p-4 shadow-sm">
                      <Check className="mt-0.5 shrink-0 text-emerald-500" size={18} />
                      <p className="text-sm font-semibold leading-6 text-slate-700">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.section>

          <motion.section
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
          >
            {analytics.map((stat, index) => (
              <motion.article
                key={stat.label}
                variants={cardVariants}
                transition={{ duration: 0.45 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group rounded-3xl bg-gradient-to-br from-white via-indigo-100/70 to-violet-100/80 p-[1px] shadow-xl shadow-indigo-100/70"
              >
                <div className="relative h-full overflow-hidden rounded-3xl border border-white/40 bg-white/75 p-5 backdrop-blur-xl">
                  <div className={`absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${stat.color} opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-30`} />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-500">{stat.label}</p>
                      <p className="mt-2 text-3xl font-black tracking-normal">{stat.value}</p>
                    </div>
                    <div className={`rounded-2xl bg-gradient-to-br ${stat.color} p-3 text-white shadow-lg shadow-indigo-200`}>
                      <stat.icon size={22} />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${stat.change.startsWith('-') ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                      {stat.change}
                    </span>
                    <div className="h-12 w-28">
                      <MiniTrend data={miniSeries[index]} stroke={index % 2 ? '#06B6D4' : '#8B5CF6'} />
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.section>

          <section id="dashboard-charts" className="scroll-mt-32 mb-8 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <PremiumCard title="Revenue momentum" subtitle="Revenue, subscriptions, and sales">
              <ResponsiveContainer width="100%" height={330}>
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 18, border: '1px solid #E0E7FF', boxShadow: '0 20px 60px rgba(99,102,241,.18)' }} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={4} fill="url(#revenueGradient)" />
                  <Area type="monotone" dataKey="sales" stroke="#06B6D4" strokeWidth={3} fill="url(#salesGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </PremiumCard>

            <PremiumCard title="Monthly subscriptions" subtitle="New subscriptions and growth">
              <ResponsiveContainer width="100%" height={330}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                  <Tooltip cursor={{ fill: 'rgba(99,102,241,.08)' }} contentStyle={{ borderRadius: 18, border: '1px solid #E0E7FF' }} />
                  <Bar dataKey="subscriptions" radius={[14, 14, 14, 14]} fill="#8B5CF6" />
                </BarChart>
              </ResponsiveContainer>
            </PremiumCard>
          </section>

          <section className="mb-8 grid gap-6 xl:grid-cols-3">
            <PremiumCard title="Sales curve" subtitle="Pipeline velocity">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E7FF" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 18, border: '1px solid #E0E7FF' }} />
                  <Line type="monotone" dataKey="sales" stroke="#EC4899" strokeWidth={4} dot={{ r: 4, fill: '#EC4899' }} />
                </LineChart>
              </ResponsiveContainer>
            </PremiumCard>

            <PremiumCard title="Growth chart" subtitle="MoM expansion">
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 18, border: '1px solid #E0E7FF' }} />
                  <Area type="monotone" dataKey="growth" stroke="#F59E0B" strokeWidth={4} fill="url(#growthGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </PremiumCard>

            <PremiumCard title="Subscription overview" subtitle="Plan distribution">
              <div className="relative h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={planBreakdown} innerRadius={74} outerRadius={102} paddingAngle={5} dataKey="value">
                      {planBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 18, border: '1px solid #E0E7FF' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-4xl font-black">76%</p>
                    <p className="text-xs font-bold text-slate-500">Paid plans</p>
                  </div>
                </div>
              </div>
            </PremiumCard>
          </section>

          <section id="dashboard-actions" className="scroll-mt-32 mb-8 grid gap-6 xl:grid-cols-[1fr_1.1fr]">
            <PremiumCard title="Activity timeline" subtitle="Live workspace movement">
              <div className="space-y-5">
                {activities.map((activity, index) => (
                  <motion.div
                    key={activity.title}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="relative flex gap-4 rounded-2xl bg-white/80 p-4 shadow-sm"
                  >
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${activity.color}`}>
                      <activity.icon size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-black text-slate-800">{activity.title}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-500">{activity.time}</p>
                    </div>
                    <span className="h-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-black text-indigo-700">{activity.status}</span>
                  </motion.div>
                ))}
              </div>
            </PremiumCard>

            <PremiumCard title="Quick actions" subtitle="High-frequency workflows">
              <div className="grid gap-4 sm:grid-cols-2">
                {quickActions.map((action) => (
                  <motion.button
                    key={action.title}
                    onClick={() => handleQuickAction(action)}
                    whileHover={{ y: -6, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${action.color} p-5 text-left text-white shadow-xl shadow-indigo-200`}
                  >
                    <span className="absolute inset-0 translate-x-[-120%] bg-white/20 transition-transform duration-700 group-hover:translate-x-[120%]" />
                    <action.icon size={26} />
                    <p className="mt-5 text-lg font-black">{action.title}</p>
                    <p className="mt-1 text-sm font-semibold text-white/75">Launch workflow</p>
                  </motion.button>
                ))}
              </div>
            </PremiumCard>
          </section>

          <section id="dashboard-customers" className="scroll-mt-32 mb-8 grid gap-6 xl:grid-cols-[1.35fr_.8fr]">
            <PremiumCard title="Recent customers" subtitle="Search, filter, and review accounts">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                <div className="flex flex-1 items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-3">
                  <Search size={18} className="text-slate-400" />
                  <input
                    value={customerQuery}
                    onChange={(event) => {
                      setCustomerQuery(event.target.value)
                      setPage(1)
                    }}
                    className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-slate-400"
                    placeholder="Search customers"
                  />
                </div>
                <button onClick={cycleFilter} className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-50 px-5 py-3 font-black text-indigo-700 transition hover:bg-indigo-100">
                  <Filter size={17} />
                  {statusFilter}
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-separate border-spacing-y-3">
                  <thead>
                    <tr className="text-left text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                      <th className="px-4">Customer</th>
                      <th className="px-4">Plan</th>
                      <th className="px-4">Status</th>
                      <th className="px-4">Revenue</th>
                      <th className="px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedCustomers.map((customer) => (
                      <tr key={customer.name} className="rounded-2xl bg-white/85 shadow-sm">
                        <td className="rounded-l-2xl px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-black text-white">
                              {customer.avatar}
                            </div>
                            <div>
                              <p className="font-black">{customer.name}</p>
                              <p className="text-sm font-semibold text-slate-500">{customer.company}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-black text-violet-700">{customer.plan}</span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">{customer.status}</span>
                        </td>
                        <td className="px-4 py-4 font-black">{customer.revenue}</td>
                        <td className="rounded-r-2xl px-4 py-4 text-right">
                          <button
                            onClick={() => toast.success(`Opening ${customer.name}'s customer menu`)}
                            className="rounded-full p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                            aria-label={`Open actions for ${customer.name}`}
                          >
                            <MoreHorizontal size={19} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm font-bold text-slate-500">
                <span>Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                    disabled={page === 1}
                    className="rounded-full bg-white px-4 py-2 shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Prev
                  </button>
                  <button
                    onClick={() => setPage((currentPage) => Math.min(totalPages, currentPage + 1))}
                    disabled={page === totalPages}
                    className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-white shadow-lg shadow-indigo-300/40 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </PremiumCard>

            <div className="grid gap-6">
              <div id="dashboard-notifications" className="scroll-mt-32">
              <PremiumCard title="Notifications" subtitle="Recent revenue events">
                <div className="space-y-3">
                  {notifications.map((item) => (
                    <div key={item.title} className="rounded-2xl bg-white/85 p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-black">{item.title}</p>
                          <p className="mt-1 text-sm font-semibold text-slate-500">{item.detail}</p>
                        </div>
                        <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-black text-pink-600">{item.badge}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </PremiumCard>
              </div>

              <PremiumCard title="Calendar" subtitle="Upcoming renewals and due dates">
                <div className="space-y-3">
                  {calendarItems.map((item) => (
                    <div key={item.title} className="flex gap-4 rounded-2xl bg-white/85 p-4 shadow-sm">
                      <div className="w-16 shrink-0 rounded-2xl bg-gradient-to-br from-sky-500 to-violet-500 px-3 py-2 text-center text-white">
                        <p className="text-xs font-bold">{item.date.split(' ')[1]}</p>
                        <p className="text-lg font-black">{item.date.split(' ')[0]}</p>
                      </div>
                      <div>
                        <p className="font-black">{item.title}</p>
                        <p className="mt-1 text-sm font-semibold text-slate-500">{item.type}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </PremiumCard>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

const PremiumCard = ({ title, subtitle, children }) => (
  <motion.article
    initial={{ opacity: 0, y: 26 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.55 }}
    className="rounded-3xl bg-gradient-to-br from-white via-indigo-100/70 to-violet-100/80 p-[1px] shadow-2xl shadow-indigo-100/70"
  >
    <div className="h-full rounded-3xl border border-white/40 bg-white/75 p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-black tracking-normal">{title}</h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">{subtitle}</p>
        </div>
        <button
          onClick={() => toast.success(`${title} options opened`)}
          className="rounded-full bg-white p-2.5 text-slate-400 shadow-sm transition hover:scale-105 hover:text-indigo-600"
          aria-label={`Open ${title} options`}
        >
          <MoreHorizontal size={18} />
        </button>
      </div>
      {children}
    </div>
  </motion.article>
)

export default Dashboard
