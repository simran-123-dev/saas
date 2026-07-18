import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { subscriptionService } from '../services/subscription.service'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ChevronDown,
  CreditCard,
  Crown,
  Gem,
  LockKeyhole,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react'
import toast from 'react-hot-toast'

const fallbackPlans = [
  {
    id: 'free',
    name: 'Free',
    amount: 0,
    currency: 'INR',
    features: ['Basic Features', '1 Team Member', 'Limited Support'],
  },
  {
    id: 'basic',
    name: 'Basic',
    amount: 999,
    currency: 'INR',
    features: ['All Free Features', '5 Team Members', 'Priority Support', 'Basic Analytics'],
  },
  {
    id: 'pro',
    name: 'Pro',
    amount: 2999,
    currency: 'INR',
    features: ['All Basic Features', '20 Team Members', '24/7 Support', 'Advanced Analytics', 'API Access'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    amount: 9999,
    currency: 'INR',
    features: ['All Pro Features', 'Unlimited Team Members', 'Dedicated Support', 'Custom Solutions', 'SLA'],
  },
]

const planMeta = {
  free: {
    icon: Sparkles,
    save: 'Save 0%',
    tone: 'from-sky-500 to-cyan-500',
    description: 'A polished start for solo founders validating workflows.',
  },
  basic: {
    icon: Rocket,
    save: 'Save 12%',
    tone: 'from-indigo-600 to-blue-500',
    description: 'Essential scale for growing teams that need clarity fast.',
  },
  pro: {
    icon: Crown,
    save: 'Save 20%',
    tone: 'from-indigo-600 via-violet-600 to-purple-600',
    description: 'The premium operating layer for high-velocity SaaS teams.',
  },
  enterprise: {
    icon: Building2,
    save: 'Save 25%',
    tone: 'from-fuchsia-500 to-amber-500',
    description: 'Security, support, and custom workflows for large teams.',
  },
}

const companies = ['NOVA', 'Aster', 'Pulse', 'Orbit', 'Clario', 'Vertex']

const testimonials = [
  {
    quote: 'The billing experience feels enterprise-grade without slowing the team down.',
    name: 'Anika Rao',
    role: 'COO, Clario Labs',
  },
  {
    quote: 'We launched our paid tiers in a week and finally had confidence in upgrades.',
    name: 'Marcus Lee',
    role: 'Founder, OrbitOps',
  },
  {
    quote: 'Clean, fast, and premium. It made our product feel more mature overnight.',
    name: 'Priya Sharma',
    role: 'Growth Lead, NovaStack',
  },
]

const faqs = [
  {
    question: 'Can I switch plans later?',
    answer: 'Yes. Upgrade or downgrade anytime, and your billing adjusts cleanly at the next renewal.',
  },
  {
    question: 'Is there a free trial?',
    answer: 'Every paid plan includes a 7-day trial so your team can evaluate the workflow before paying.',
  },
  {
    question: 'Do yearly plans include a discount?',
    answer: 'Yearly billing saves 20% across paid plans and keeps invoices simpler for finance teams.',
  },
  {
    question: 'What payment methods are supported?',
    answer: 'You can pay securely with major cards through Stripe-powered checkout infrastructure.',
  },
]

const formatPrice = (amount, billingCycle) => {
  if (amount === 0) return 'Free'
  const finalAmount = billingCycle === 'yearly' ? Math.round(amount * 0.8) : amount
  return `INR ${finalAmount.toLocaleString('en-IN')}`
}

const Plans = () => {
  const { user } = useAuth()
  const [plans, setPlans] = useState(fallbackPlans)
  const [loading, setLoading] = useState(true)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [billingCycle, setBillingCycle] = useState('monthly')
  const [openFaq, setOpenFaq] = useState(0)

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      const response = await subscriptionService.getPlans()
      setPlans(response.data.data.plans)
    } catch (error) {
      console.error('Error fetching plans:', error)
      setPlans(fallbackPlans)
    } finally {
      setLoading(false)
    }
  }

  const handleSubscribe = async (planId) => {
    if (!user) {
      toast.error('Please login to subscribe')
      return
    }

    try {
      const response = await subscriptionService.activate({
        planId,
        billingCycle,
      })

      if (response.data.success) {
        toast.success('Subscription activated')
        setSelectedPlan(planId)
      }
    } catch (error) {
      console.error('Subscription error:', error)
      toast.error('Failed to activate subscription')
    }
  }

  return (
    <main className="relative isolate -mx-4 -my-8 min-h-screen overflow-hidden bg-gradient-to-br from-white via-indigo-50 to-violet-100 px-4 py-10 font-['Poppins',theme(fontFamily.sans)] text-slate-900 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.08)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
      <div className="pointer-events-none absolute -left-28 top-20 h-72 w-72 animate-[float_9s_ease-in-out_infinite] rounded-full bg-gradient-to-br from-cyan-300/60 to-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-40 h-96 w-96 animate-[float_11s_ease-in-out_infinite_reverse] rounded-full bg-gradient-to-br from-violet-400/50 to-pink-300/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-48 left-1/2 h-80 w-80 animate-[float_12s_ease-in-out_infinite] rounded-full bg-gradient-to-br from-amber-200/50 to-indigo-300/20 blur-3xl" />

      <section className="relative mx-auto max-w-7xl pt-12 text-center sm:pt-16">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-sm font-semibold text-indigo-700 shadow-lg shadow-indigo-200/40 backdrop-blur-xl animate-[sectionUp_0.7s_ease-out_both]">
          <Sparkles size={16} />
          Premium billing for ambitious SaaS teams
        </div>
        <h1 className="mx-auto max-w-5xl text-5xl font-black leading-[1.02] tracking-normal sm:text-6xl lg:text-7xl animate-[sectionUp_0.8s_ease-out_0.08s_both]">
          <span className="block">Choose Your</span>
          <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
            Perfect Plan
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-slate-600 sm:text-xl animate-[sectionUp_0.8s_ease-out_0.16s_both]">
          Flexible subscriptions, elegant checkout flows, and the operating power your product needs as it grows from first customer to enterprise scale.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row animate-[sectionUp_0.8s_ease-out_0.24s_both]">
          <div className="rounded-full border border-white/60 bg-white/70 p-1.5 shadow-xl shadow-indigo-200/40 backdrop-blur-xl">
            {['monthly', 'yearly'].map((cycle) => (
              <button
                key={cycle}
                onClick={() => setBillingCycle(cycle)}
                className={`rounded-full px-6 py-3 text-sm font-bold capitalize transition-all duration-300 ${
                  billingCycle === cycle
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-400/40'
                    : 'text-slate-600 hover:text-indigo-700'
                }`}
              >
                {cycle}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-pink-500 px-4 py-2 text-sm font-black text-white shadow-lg shadow-pink-300/40">
            <Zap size={16} />
            Yearly saves 20%
          </span>
        </div>
      </section>

      <section className="relative mx-auto mt-16 grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-4 lg:items-center">
        {plans.map((plan, index) => {
          const meta = planMeta[plan.id] || planMeta.basic
          const Icon = meta.icon
          const isPro = plan.id === 'pro'

          return (
            <article
              key={plan.id}
              className={`group relative rounded-3xl bg-gradient-to-br p-[1px] shadow-xl transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl ${
                isPro
                  ? 'from-indigo-500 via-violet-500 to-pink-500 lg:scale-110'
                  : 'from-white/80 via-indigo-200/70 to-violet-200/80'
              } animate-[sectionUp_0.75s_ease-out_both]`}
              style={{ animationDelay: `${index * 110 + 220}ms` }}
            >
              <div className="relative h-full overflow-hidden rounded-3xl border border-white/40 bg-white/70 p-7 backdrop-blur-xl">
                <div className={`absolute inset-x-6 -top-16 h-32 rounded-full bg-gradient-to-r ${meta.tone} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-35`} />

                {isPro && (
                  <div className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1.5 text-xs font-black uppercase tracking-[0.16em] text-white shadow-lg shadow-violet-400/50">
                    <Star size={13} fill="currentColor" />
                    Most Popular
                  </div>
                )}

                <div className={`mb-6 inline-flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br ${meta.tone} text-white shadow-lg shadow-indigo-300/40`}>
                  <Icon size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black capitalize">{plan.name}</h2>
                  <p className="mt-3 min-h-16 text-sm leading-6 text-slate-600">{meta.description}</p>
                </div>

                <div className="mt-7">
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-black tracking-normal">{formatPrice(plan.amount, billingCycle)}</span>
                    {plan.amount > 0 && <span className="pb-1 text-sm font-semibold text-slate-500">/month</span>}
                  </div>
                  <div className="mt-3 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                    {billingCycle === 'yearly' ? 'Save 20%' : meta.save}
                  </div>
                </div>

                <ul className="mt-8 space-y-4">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={feature} className="flex items-start gap-3 text-sm font-medium text-slate-700">
                      <span className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${featureIndex % 2 === 0 ? 'from-cyan-400 to-blue-500' : 'from-violet-500 to-pink-500'} text-white`}>
                        <Check size={13} strokeWidth={3} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={selectedPlan === plan.id}
                  className={`mt-9 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-black transition-all duration-300 hover:scale-105 ${
                    selectedPlan === plan.id
                      ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-300/40'
                      : plan.id === 'free'
                        ? 'border border-indigo-100 bg-white text-indigo-700 shadow-lg shadow-indigo-100 hover:shadow-indigo-200'
                        : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-400/30 hover:shadow-indigo-400/60'
                  }`}
                >
                  {selectedPlan === plan.id ? 'Active Plan' : plan.id === 'free' ? 'Get Started' : 'Subscribe Now'}
                  <ArrowRight size={18} />
                </button>
              </div>
            </article>
          )
        })}
      </section>

      <section className="relative mx-auto mt-20 max-w-7xl rounded-3xl border border-white/40 bg-white/70 p-6 shadow-xl backdrop-blur-xl sm:p-8 animate-[sectionUp_0.8s_ease-out_0.2s_both]">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-indigo-600">Secure checkout</p>
            <h2 className="mt-2 text-2xl font-black">Trusted payment rails, familiar logos, zero friction.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {['Visa', 'Mastercard', 'Stripe'].map((logo) => (
              <div key={logo} className="inline-flex items-center gap-2 rounded-2xl border border-indigo-100 bg-white px-5 py-3 font-black text-slate-700 shadow-sm">
                <CreditCard size={18} className="text-indigo-600" />
                {logo}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative mx-auto mt-20 max-w-7xl text-center">
        <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">Chosen by modern teams</p>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {companies.map((company) => (
            <div key={company} className="rounded-3xl border border-white/40 bg-white/70 px-5 py-5 text-lg font-black text-slate-500 shadow-lg shadow-indigo-100/50 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:text-indigo-600">
              {company}
            </div>
          ))}
        </div>
      </section>

      <section className="relative mx-auto mt-20 max-w-7xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-indigo-600">Testimonials</p>
          <h2 className="mt-3 text-3xl font-black sm:text-4xl">Designed for teams that care about polish.</h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <div key={testimonial.name} className="rounded-3xl border border-white/40 bg-white/70 p-7 shadow-xl shadow-indigo-100/60 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="mb-5 flex gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} size={17} fill="currentColor" />
                ))}
              </div>
              <p className="text-lg font-semibold leading-8 text-slate-700">"{testimonial.quote}"</p>
              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 font-black text-white">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <p className="font-black">{testimonial.name}</p>
                  <p className="text-sm text-slate-500">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative mx-auto mt-20 max-w-4xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-indigo-600">FAQ</p>
          <h2 className="mt-3 text-3xl font-black sm:text-4xl">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index
            return (
              <div key={faq.question} className="overflow-hidden rounded-3xl border border-white/40 bg-white/70 shadow-lg shadow-indigo-100/50 backdrop-blur-xl">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-lg font-black"
                >
                  {faq.question}
                  <ChevronDown className={`shrink-0 text-indigo-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <div className={`grid transition-all duration-500 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <p className="px-6 pb-6 leading-7 text-slate-600">{faq.answer}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <footer className="relative mx-auto mt-20 max-w-7xl rounded-t-3xl border border-white/40 bg-white/70 px-6 py-8 shadow-xl shadow-indigo-100/60 backdrop-blur-xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xl font-black">
              <Gem className="text-indigo-600" />
              SaaS Suite
            </div>
            <p className="mt-2 text-sm text-slate-500">Premium subscription infrastructure for modern teams.</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm font-bold text-slate-500">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={16} /> Secure</span>
            <span className="inline-flex items-center gap-1.5"><LockKeyhole size={16} /> Encrypted</span>
            <span className="inline-flex items-center gap-1.5"><Users size={16} /> Team ready</span>
            <span className="inline-flex items-center gap-1.5"><BadgeCheck size={16} /> SLA options</span>
          </div>
        </div>
      </footer>

      {loading && (
        <div className="fixed inset-x-0 top-0 z-50 h-1 overflow-hidden bg-indigo-100">
          <div className="h-full w-1/2 animate-[loadingBar_1.1s_ease-in-out_infinite] bg-gradient-to-r from-indigo-600 to-violet-600" />
        </div>
      )}
    </main>
  )
}

export default Plans
