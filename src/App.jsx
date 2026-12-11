import { useState, useMemo, useEffect } from 'react'
import axios from 'axios'

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  CircleHelp,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  X,
  Trash2,
  TrendingUp,
  TrendingDown,
  Target,
  RefreshCw,
  User,
  Mail,
  Save,
  ArrowLeft
} from 'lucide-react'

import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import './App.css'


// CHART DATA

const chartData = [
  { month: 'Jan', income: 45000, expenses: 22000 },
  { month: 'Feb', income: 52000, expenses: 28000 },
  { month: 'Mar', income: 48000, expenses: 25000 },
  { month: 'Apr', income: 65000, expenses: 35000 },
  { month: 'May', income: 58000, expenses: 30000 },
  { month: 'Jun', income: 75000, expenses: 38000 },
  { month: 'Jul', income: 68000, expenses: 32000 },
  { month: 'Aug', income: 85000, expenses: 42000 },
  { month: 'Sep', income: 78000, expenses: 39000 },
  { month: 'Oct', income: 92000, expenses: 45000 },
  { month: 'Nov', income: 88000, expenses: 40000 },
  { month: 'Dec', income: 105000, expenses: 48000 },
]


// INITIAL TRANSACTIONS

const initialTransactions = []

const openingBalance = 0


// UTILITIES

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount)
}

function formatDate(date) {
  return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}


// SIDEBAR

function Sidebar({
  activePage,
  setActivePage,
  profile
}) {
  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Transactions', icon: ArrowLeftRight },
    { name: 'My Wallet', icon: Wallet },
    { name: 'Analytics', icon: ChartNoAxesCombined },
  ]

  const bottomItems = [
    { name: 'Settings', icon: Settings },
    { name: 'Help Center', icon: CircleHelp },
  ]

  return (
    <aside className="sidebar flex flex-col p-5">

      <div className="flex items-center gap-3 mb-12">

        <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center">
          <Wallet size={22} />
        </div>

        <div className="sidebar-label">
          <h1 className="text-xl font-bold">
            Fin<span className="text-violet-400">Track</span>
          </h1>
          <p className="text-xs text-gray-500">
            Personal Finance
          </p>
        </div>

      </div>

      <p className="sidebar-label text-xs text-gray-500 uppercase tracking-widest mb-4">
        Menu
      </p>

      <nav className="flex flex-col gap-2">

        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.name}
              onClick={() => setActivePage(item.name)}
              className={`nav-item flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${
                activePage === item.name
                  ? 'active'
                  : 'text-gray-400'
              }`}
            >
              <Icon size={20} />
              <span className="sidebar-text">
                {item.name}
              </span>
            </button>
          )
        })}

      </nav>

      <div className="mt-auto">

        <p className="sidebar-label text-xs text-gray-500 uppercase tracking-widest mb-4">
          Support
        </p>

        {bottomItems.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.name}
              onClick={() => setActivePage(item.name)}
              className={`nav-item w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${
                activePage === item.name
                  ? 'active'
                  : 'text-gray-400'
              }`}
            >
              <Icon size={20} />
              <span className="sidebar-text">
                {item.name}
              </span>
            </button>
          )
        })}

        {/* CLICKABLE PROFILE */}

        <button
          onClick={() => setActivePage('My Account')}
          className={`w-full border-t border-gray-800 mt-6 pt-5 flex items-center gap-3 text-left rounded-lg transition hover:bg-[#1b1b28] ${
            activePage === 'My Account' ? 'bg-[#1b1b28]' : ''
          }`}
        >

          <div className="w-10 h-10 rounded-full bg-violet-500 flex items-center justify-center font-bold">
            {profile.name.charAt(0).toUpperCase()}
          </div>

          <div className="sidebar-label">
            <p className="text-sm font-semibold">
              {profile.name}
            </p>
            <p className="text-xs text-gray-500">
              Free Plan
            </p>
          </div>

        </button>

      </div>

    </aside>
  )
}


// STAT CARD

function StatCard({
  title,
  amount,
  percentage,
  positive,
  icon: Icon
}) {
  return (
    <div className="card stat-card p-5">

      <div className="flex justify-between items-center mb-5">

        <p className="text-sm text-gray-400">
          {title}
        </p>

        <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
          <Icon size={21} />
        </div>

      </div>

      <h2 className="text-2xl font-bold mb-3">
        {formatCurrency(amount)}
      </h2>

      <div className="flex items-center gap-2 text-xs">

        <span className={`flex items-center gap-1 ${
          positive ? 'text-green-400' : 'text-red-400'
        }`}>
          {positive
            ? <TrendingUp size={14} />
            : <TrendingDown size={14} />
          }
          {percentage}
        </span>

        <span className="text-gray-500">
          vs last month
        </span>

      </div>

    </div>
  )
}


// EXCHANGE RATE API

function ExchangeRate() {
  const [rate, setRate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchExchangeRate() {
    try {
      setLoading(true)
      setError('')

      const response = await axios.get(
        'https://open.er-api.com/v6/latest/USD',
        { timeout: 10000 }
      )

      if (response.data.result !== 'success') {
        throw new Error('Exchange rate service unavailable')
      }

      const currentRate = response.data.rates?.INR

      if (typeof currentRate !== 'number') {
        throw new Error('INR rate not found')
      }

      setRate({
        value: currentRate,
        updatedAt: response.data.time_last_update_utc
      })

    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.message ||
        'Unable to fetch exchange rate.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExchangeRate()
  }, [])

  return (
    <div className="card p-5 mb-7">

      <div className="flex justify-between items-center mb-5">

        <div>
          <h2 className="text-lg font-semibold">
            Live Currency Exchange
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            USD to INR conversion
          </p>
        </div>

        <button
          onClick={fetchExchangeRate}
          disabled={loading}
          className="text-violet-400 hover:text-violet-300 disabled:opacity-50"
          title="Refresh exchange rate"
        >
          <RefreshCw
            size={19}
            className={loading ? 'animate-spin' : ''}
          />
        </button>

      </div>

      {loading && (
        <p className="text-violet-400 text-sm">
          Loading exchange rate...
        </p>
      )}

      {!loading && error && (
        <div>
          <p className="text-red-400 text-sm mb-3">
            {error}
          </p>
          <button
            onClick={fetchExchangeRate}
            className="text-sm text-violet-400"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && rate && (
        <div>
          <h3 className="text-3xl font-bold text-violet-400">
            ₹{rate.value.toFixed(2)}
          </h3>

          <p className="text-sm text-gray-400 mt-2">
            1 USD = {rate.value.toFixed(2)} INR
          </p>

          <p className="text-xs text-gray-600 mt-3">
            Last updated: {rate.updatedAt}
          </p>
        </div>
      )}

    </div>
  )
}


// TRANSACTION ITEM

function TransactionItem({ transaction, onDelete }) {
  return (
    <div className="transaction-row flex items-center justify-between p-4 rounded-xl transition-colors">

      <div className="flex items-center gap-3">

        <div className="w-11 h-11 rounded-xl bg-[#252536] flex items-center justify-center text-xl">
          {transaction.icon}
        </div>

        <div>
          <h3 className="text-sm font-semibold">
            {transaction.name}
          </h3>

          <p className="text-xs text-gray-500 mt-1">
            {transaction.category} • {formatDate(transaction.date)}
          </p>
        </div>

      </div>

      <div className="flex items-center gap-3">

        <p className={`text-sm font-semibold ${
          transaction.type === 'income'
            ? 'text-green-400'
            : 'text-red-400'
        }`}>
          {transaction.type === 'income' ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </p>

        <button
          onClick={() => onDelete(transaction.id)}
          title="Delete transaction"
          className="text-gray-600 hover:text-red-400 transition"
        >
          <Trash2 size={16} />
        </button>

      </div>

    </div>
  )
}


// ADD TRANSACTION MODAL

function AddTransactionModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: '',
    category: 'Food',
    amount: '',
    type: 'expense',
    date: new Date().toISOString().slice(0, 10)
  })

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!form.name.trim() || Number(form.amount) <= 0) {
      return
    }

    const newTransaction = {
      ...form,
      id: Date.now(),
      amount: Number(form.amount),
      icon: form.type === 'income' ? '💰' : '💳'
    }

    onAdd(newTransaction)
    onClose()
  }

  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4">

      <div className="card w-full max-w-md p-6">

        <div className="flex justify-between items-center mb-6">

          <div>
            <h2 className="text-xl font-bold">
              Add Transaction
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Enter your transaction details.
            </p>
          </div>

          <button onClick={onClose}>
            <X size={22} />
          </button>

        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="text-sm text-gray-400 block mb-2">
              Transaction Name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Grocery Shopping"
              className="w-full bg-[#09090f] border border-gray-700 rounded-xl p-3 text-sm"
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">
              Amount (₹)
            </label>
            <input
              name="amount"
              type="number"
              min="1"
              value={form.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              className="w-full bg-[#09090f] border border-gray-700 rounded-xl p-3 text-sm"
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">
              Transaction Type
            </label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full bg-[#09090f] border border-gray-700 rounded-xl p-3 text-sm"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">
              Category
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full bg-[#09090f] border border-gray-700 rounded-xl p-3 text-sm"
            >
              <option>Food</option>
              <option>Shopping</option>
              <option>Transport</option>
              <option>Bills</option>
              <option>Entertainment</option>
              <option>Salary</option>
              <option>Freelance</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">
              Date
            </label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              className="w-full bg-[#09090f] border border-gray-700 rounded-xl p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            className="primary-button w-full py-3 rounded-xl font-semibold"
          >
            Add Transaction
          </button>

        </form>

      </div>

    </div>
  )
}


// MY ACCOUNT PAGE

function AccountPage({ profile, setProfile, onBack }) {
  const [form, setForm] = useState(profile)
  const [saved, setSaved] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setSaved(false)
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!form.name.trim() || !form.email.trim()) {
      return
    }

    setProfile(form)
    localStorage.setItem('fintrack-profile', JSON.stringify(form))
    setSaved(true)
  }

  return (
    <div className="max-w-3xl">

      <button
        onClick={onBack}
        className="flex items-center gap-2 text-violet-400 hover:text-violet-300 mb-7"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="card p-6 md:p-8">

        <div className="flex items-center gap-4 mb-8">

          <div className="w-16 h-16 rounded-full bg-violet-600 flex items-center justify-center text-2xl font-bold">
            {form.name.charAt(0).toUpperCase() || 'A'}
          </div>

          <div>
            <h2 className="text-xl font-bold">
              {form.name}
            </h2>
            <p className="text-sm text-gray-500">
              Personal Account • Free Plan
            </p>
          </div>

        </div>

        <div className="border-t border-gray-800 pt-6">

          <h3 className="text-lg font-semibold mb-2">
            Profile Information
          </h3>

          <p className="text-sm text-gray-500 mb-6">
            Update your personal account details.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="text-sm text-gray-400 block mb-2">
                Full Name
              </label>

              <div className="flex items-center gap-3 bg-[#09090f] border border-gray-700 rounded-xl px-3">
                <User size={18} className="text-gray-500" />

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full bg-transparent py-3 text-sm"
                  placeholder="Enter your name"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-400 block mb-2">
                Email Address
              </label>

              <div className="flex items-center gap-3 bg-[#09090f] border border-gray-700 rounded-xl px-3">
                <Mail size={18} className="text-gray-500" />

                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full bg-transparent py-3 text-sm"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-400 block mb-2">
                Membership
              </label>

              <div className="bg-[#09090f] border border-gray-700 rounded-xl p-3 text-sm text-gray-400">
                Free Plan
              </div>
            </div>

            <button
              type="submit"
              className="primary-button flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm"
            >
              <Save size={17} />
              Save Profile
            </button>

            {saved && (
              <p className="text-sm text-green-400">
                Profile updated successfully!
              </p>
            )}

          </form>

        </div>

      </div>

    </div>
  )
}


// EDITABLE SAVINGS GOAL

function SavingsGoalCard() {
  const [goal, setGoal] = useState(() => {
    try {
      const saved = localStorage.getItem('fintrack-savings-goal')
      return saved
        ? JSON.parse(saved)
        : { savedAmount: 18000, targetAmount: 25000 }
    } catch {
      return { savedAmount: 18000, targetAmount: 25000 }
    }
  })
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(goal)

  const progress = goal.targetAmount > 0
    ? Math.min((goal.savedAmount / goal.targetAmount) * 100, 100)
    : 0
  const progressValue = Math.round(progress)

  function handleSave(event) {
    event.preventDefault()
    const savedAmount = Number(draft.savedAmount)
    const targetAmount = Number(draft.targetAmount)

    if (!Number.isFinite(savedAmount) || !Number.isFinite(targetAmount) || savedAmount < 0 || targetAmount <= 0) {
      return
    }

    const updatedGoal = { savedAmount, targetAmount }
    setGoal(updatedGoal)
    localStorage.setItem('fintrack-savings-goal', JSON.stringify(updatedGoal))
    setIsEditing(false)
  }

  function handleCancel() {
    setDraft(goal)
    setIsEditing(false)
  }

  return (
    <div className="card p-5">
      <div className="flex justify-between items-start gap-3 mb-2">
        <div>
          <h2 className="font-semibold text-lg">Savings Goal</h2>
          <p className="text-xs text-gray-500 mt-1">Your monthly savings target</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(goal)
            setIsEditing(true)
          }}
          className="text-sm text-violet-400 hover:text-violet-300"
        >
          Edit goal
        </button>
      </div>

      {isEditing ? (
        <form onSubmit={handleSave} className="space-y-4 mt-6">
          <div>
            <label className="block text-xs text-gray-400 mb-2" htmlFor="savedAmount">Amount saved (₹)</label>
            <input
              id="savedAmount"
              type="number"
              min="0"
              step="1"
              value={draft.savedAmount}
              onChange={event => setDraft(previous => ({ ...previous, savedAmount: event.target.value }))}
              className="w-full bg-[#09090f] border border-gray-700 rounded-xl p-3 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-2" htmlFor="targetAmount">Target amount (₹)</label>
            <input
              id="targetAmount"
              type="number"
              min="1"
              step="1"
              value={draft.targetAmount}
              onChange={event => setDraft(previous => ({ ...previous, targetAmount: event.target.value }))}
              className="w-full bg-[#09090f] border border-gray-700 rounded-xl p-3 text-sm"
              required
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="primary-button flex-1 py-2.5 rounded-xl text-sm font-semibold">Save goal</button>
            <button type="button" onClick={handleCancel} className="bg-[#252535] px-4 py-2.5 rounded-xl text-sm">Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex justify-center my-7">
            <div
              className="relative w-40 h-40 rounded-full flex items-center justify-center"
              style={{ background: `conic-gradient(#8b5cf6 0% ${progress}%, #292938 ${progress}% 100%)` }}
            >
              <div className="absolute w-32 h-32 rounded-full bg-[#14141e] flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{progressValue}%</span>
                <span className="text-xs text-gray-500">Completed</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between text-sm mb-3 gap-2">
            <span className="text-gray-400">Saved</span>
            <span className="font-semibold text-right">{formatCurrency(goal.savedAmount)} / {formatCurrency(goal.targetAmount)}</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#292938] overflow-hidden">
            <div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
          {goal.savedAmount >= goal.targetAmount && (
            <p className="text-xs text-green-400 mt-3">Savings target achieved!</p>
          )}
        </>
      )}
    </div>
  )
}


// CATEGORY-WISE EXPENSE ANALYTICS

function CategoryExpenseCard({ transactions }) {
  const categoryData = useMemo(() => {
    const totals = transactions
      .filter(item => item.type === 'expense')
      .reduce((result, item) => {
        const category = item.category || 'Other'
        result[category] = (result[category] || 0) + Number(item.amount || 0)
        return result
      }, {})

    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [transactions])

  const colors = ['#8b5cf6', '#22d3ee', '#f59e0b', '#10b981', '#ec4899', '#f97316', '#64748b', '#a3e635']
  const total = categoryData.reduce((sum, item) => sum + item.value, 0)

  return (
    <section className="card p-5 mb-7">
      <div className="mb-5">
        <h2 className="font-semibold text-lg">Expense Breakdown</h2>
        <p className="text-xs text-gray-500 mt-1">Your spending by category</p>
      </div>

      {categoryData.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={entry.name} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={value => formatCurrency(value)}
                  contentStyle={{ background: '#191923', border: '1px solid #333', borderRadius: '12px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-4">
            <div className="mb-4">
              <p className="text-xs text-gray-500">Total expenses</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(total)}</p>
            </div>
            {categoryData.map((item, index) => {
              const percentage = total > 0 ? (item.value / total) * 100 : 0
              return (
                <div key={item.name}>
                  <div className="flex justify-between items-center gap-3 text-sm mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: colors[index % colors.length] }} />
                      <span className="text-gray-300 truncate">{item.name}</span>
                    </div>
                    <span className="text-gray-400 whitespace-nowrap">{formatCurrency(item.value)} · {percentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#292938] overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: colors[index % colors.length] }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-gray-400">No expense transactions yet.</p>
          <p className="text-xs text-gray-500 mt-2">Add an expense to see your category breakdown.</p>
        </div>
      )}
    </section>
  )
}


// ANALYTICS PAGE - BASED ON REAL TRANSACTIONS

function AnalyticsPage({ transactions }) {
  const currentYear = new Date().getFullYear()
  const availableYears = [...new Set([
    currentYear,
    ...transactions
      .map(item => Number(String(item.date || '').slice(0, 4)))
      .filter(year => Number.isInteger(year) && year > 1900)
  ])].sort((a, b) => b - a)

  const [selectedYear, setSelectedYear] = useState(currentYear)

  const monthlyData = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, index) => ({
      month: new Date(selectedYear, index, 1).toLocaleString('en-IN', { month: 'short' }),
      income: 0,
      expenses: 0
    }))

    transactions.forEach(item => {
      const date = new Date(`${item.date}T00:00:00`)
      if (Number.isNaN(date.getTime()) || date.getFullYear() !== selectedYear) return
      const amount = Number(item.amount) || 0
      if (item.type === 'income') months[date.getMonth()].income += amount
      if (item.type === 'expense') months[date.getMonth()].expenses += amount
    })

    return months
  }, [transactions, selectedYear])

  const yearTransactions = useMemo(() => transactions.filter(item => {
    const date = new Date(`${item.date}T00:00:00`)
    return !Number.isNaN(date.getTime()) && date.getFullYear() === selectedYear
  }), [transactions, selectedYear])

  const totalIncome = yearTransactions
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0)

  const totalExpenses = yearTransactions
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0)

  const netSavings = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0

  const categoryData = useMemo(() => {
    const totals = yearTransactions
      .filter(item => item.type === 'expense')
      .reduce((result, item) => {
        const category = item.category || 'Other'
        result[category] = (result[category] || 0) + (Number(item.amount) || 0)
        return result
      }, {})

    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [yearTransactions])

  const colors = ['#8b5cf6', '#22d3ee', '#f59e0b', '#10b981', '#ec4899', '#f97316', '#64748b', '#a3e635']

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">A summary of your recorded transactions</p>
          <h2 className="text-xl font-semibold mt-1">Financial performance</h2>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-400">
          Year
          <select
            value={selectedYear}
            onChange={event => setSelectedYear(Number(event.target.value))}
            className="bg-[#09090f] border border-gray-800 rounded-xl px-3 py-2 text-white"
          >
            {availableYears.map(year => <option key={year} value={year}>{year}</option>)}
          </select>
        </label>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-sm text-gray-400">Total income</p>
          <p className="text-2xl font-bold text-green-400 mt-3">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-400">Total expenses</p>
          <p className="text-2xl font-bold text-red-400 mt-3">{formatCurrency(totalExpenses)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-400">Net savings</p>
          <p className={`text-2xl font-bold mt-3 ${netSavings >= 0 ? 'text-violet-400' : 'text-red-400'}`}>{formatCurrency(netSavings)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-400">Savings rate</p>
          <p className="text-2xl font-bold mt-3">{savingsRate.toFixed(1)}%</p>
          <p className="text-xs text-gray-500 mt-1">Net savings as a share of income</p>
        </div>
      </section>

      <section className="card p-5">
        <div className="mb-5">
          <h3 className="text-lg font-semibold">Monthly cash flow</h3>
          <p className="text-xs text-gray-500 mt-1">Income and expenses from transactions recorded in {selectedYear}</p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="analyticsIncomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="analyticsExpenseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#292938" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="#777" tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis stroke="#777" tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={value => `₹${value / 1000}k`} />
              <Tooltip contentStyle={{ background: '#191923', border: '1px solid #333', borderRadius: '12px', color: '#fff' }} formatter={value => formatCurrency(value)} />
              <Area type="monotone" dataKey="income" name="Income" stroke="#a78bfa" strokeWidth={3} fill="url(#analyticsIncomeGradient)" />
              <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#22d3ee" strokeWidth={3} fill="url(#analyticsExpenseGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card p-5">
        <div className="mb-5">
          <h3 className="text-lg font-semibold">Expense categories</h3>
          <p className="text-xs text-gray-500 mt-1">Where your money went in {selectedYear}</p>
        </div>
        {categoryData.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={62} outerRadius={96} paddingAngle={3}>
                    {categoryData.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}
                  </Pie>
                  <Tooltip formatter={value => formatCurrency(value)} contentStyle={{ background: '#191923', border: '1px solid #333', borderRadius: '12px', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              {categoryData.map((item, index) => {
                const percentage = totalExpenses > 0 ? (item.value / totalExpenses) * 100 : 0
                return (
                  <div key={item.name}>
                    <div className="flex justify-between gap-3 text-sm mb-2">
                      <span className="text-gray-300">{item.name}</span>
                      <span className="text-gray-400">{formatCurrency(item.value)} · {percentage.toFixed(1)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#292938] overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: colors[index % colors.length] }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-10">No expense transactions recorded for {selectedYear}.</p>
        )}
      </section>

      <p className="text-xs text-gray-600">Reports are calculated from your saved transactions. Add accurate dates and amounts for meaningful results.</p>
    </div>
  )
}


// MAIN APP

function App() {

  const [activePage, setActivePage] = useState('Dashboard')
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  // PROFILE STATE

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('fintrack-profile')
      return saved
        ? JSON.parse(saved)
        : {
            name: 'Ashwini',
            email: ''
          }
    } catch {
      return {
        name: 'Ashwini',
        email: ''
      }
    }
  })

  // TRANSACTION STATE

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('fintrack-transactions')
      return saved
        ? JSON.parse(saved)
        : initialTransactions
    } catch {
      return initialTransactions
    }
  })

  // SAVE TRANSACTIONS

  useEffect(() => {
    localStorage.setItem(
      'fintrack-transactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

  // CALCULATIONS

  const totalIncome = transactions
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0)

  const totalExpenses = transactions
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0)

  const totalBalance =
    openingBalance + totalIncome - totalExpenses

  // SEARCH AND FILTER

  const filteredTransactions = useMemo(() => {
    return transactions.filter(item => {

      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        filter === 'all' || item.type === filter

      return matchesSearch && matchesFilter
    })
  }, [transactions, search, filter])

  // ADD TRANSACTION

  function addTransaction(transaction) {
    setTransactions(previous => [
      transaction,
      ...previous
    ])
  }

  // DELETE TRANSACTION

  function deleteTransaction(id) {
    setTransactions(previous =>
      previous.filter(item => item.id !== id)
    )
  }

  // PROFILE PAGE

  if (activePage === 'My Account') {
    return (
      <div className="dashboard flex">

        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          profile={profile}
        />

        <main className="main-content p-5 md:p-8">

          <header className="mb-9">
            <p className="text-sm text-gray-500 mb-2">
              Manage your personal information
            </p>
            <h1 className="text-2xl md:text-3xl font-bold">
              My Account
            </h1>
          </header>

          <AccountPage
            profile={profile}
            setProfile={setProfile}
            onBack={() => setActivePage('Dashboard')}
          />

        </main>

      </div>
    )
  }

  // ANALYTICS PAGE

  if (activePage === 'Analytics') {
    return (
      <div className="dashboard flex">
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          profile={profile}
        />
        <main className="main-content p-5 md:p-8">
          <header className="mb-8">
            <p className="text-sm text-gray-500 mb-2">Understand your income, expenses and savings</p>
            <h1 className="text-2xl md:text-3xl font-bold">Analytics</h1>
          </header>
          <AnalyticsPage transactions={transactions} />
        </main>
      </div>
    )
  }

  // DASHBOARD

  return (
    <div className="dashboard flex">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        profile={profile}
      />

      <main className="main-content p-5 md:p-8">

        {/* HEADER */}

        <header className="flex items-center justify-between mb-9">

          <div>
            <p className="text-sm text-gray-500 mb-2">
              Welcome back, {profile.name} 👋
            </p>

            <h1 className="text-2xl md:text-3xl font-bold">
              {activePage}
            </h1>
          </div>

          <div className="flex items-center gap-3">

            <button className="w-10 h-10 rounded-xl bg-[#171722] flex items-center justify-center text-gray-400">
              <Bell size={19} />
            </button>

            <button
              onClick={() => setShowModal(true)}
              className="primary-button flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">
                Add Transaction
              </span>
            </button>

          </div>

        </header>

        {/* BALANCE */}

        <section className="card p-6 md:p-8 mb-6 relative overflow-hidden">

          <div className="absolute -right-10 -top-20 w-64 h-64 bg-violet-600/10 blur-3xl rounded-full" />

          <div className="relative">

            <div className="flex justify-between items-center mb-5">
              <p className="text-gray-400 text-sm">
                Total Available Balance
              </p>
              <Wallet className="text-violet-400" size={23} />
            </div>

            <h2 className="text-3xl md:text-4xl font-bold mb-5">
              {formatCurrency(totalBalance)}
            </h2>

            <div className="flex items-center gap-2 text-sm text-green-400">
              <TrendingUp size={17} />
              <span>Your finances are being tracked</span>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">

              <button
                onClick={() => setShowModal(true)}
                className="primary-button px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-2"
              >
                <Plus size={17} />
                Add Transaction
              </button>

              <button className="bg-[#252535] px-5 py-3 rounded-xl text-sm flex items-center gap-2">
                <Download size={17} />
                Export
              </button>

            </div>

          </div>

        </section>

        {/* STAT CARDS */}

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-7">

          <StatCard
            title="Total Income"
            amount={totalIncome}
            percentage="+12.8%"
            positive={true}
            icon={ArrowDownRight}
          />

          <StatCard
            title="Total Expenses"
            amount={totalExpenses}
            percentage="-4.2%"
            positive={true}
            icon={ArrowUpRight}
          />

          <StatCard
            title="Net Savings"
            amount={totalIncome - totalExpenses}
            percentage="+8.4%"
            positive={true}
            icon={Target}
          />

        </section>

        {/* CHART */}

        <section className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-7">

          <div className="card p-5 xl:col-span-2">

            <h2 className="font-semibold text-lg mb-2">
              Financial Overview
            </h2>

            <p className="text-xs text-gray-500 mb-6">
              Income vs Expenses
            </p>

            <div className="flex items-center gap-5 mb-5">

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="w-2 h-2 rounded-full bg-violet-500" />
                Income
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Expenses
              </div>

            </div>

            <div className="h-64 w-full">

              <ResponsiveContainer width="100%" height="100%">

                <AreaChart data={chartData}>

                  <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>

                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#292938"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    stroke="#777"
                    tick={{ fill: '#888', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    stroke="#777"
                    tick={{ fill: '#888', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={value => `₹${value / 1000}k`}
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#191923',
                      border: '1px solid #333',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                    formatter={value => formatCurrency(value)}
                  />

                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#a78bfa"
                    strokeWidth={3}
                    fill="url(#incomeGradient)"
                  />

                  <Area
                    type="monotone"
                    dataKey="expenses"
                    stroke="#22d3ee"
                    strokeWidth={3}
                    fill="url(#expenseGradient)"
                  />

                </AreaChart>

              </ResponsiveContainer>

            </div>

          </div>

          {/* SAVINGS GOAL */}

          <SavingsGoalCard />

        </section>

        {/* CATEGORY-WISE EXPENSE ANALYTICS */}

        <CategoryExpenseCard transactions={transactions} />

        {/* EXCHANGE RATE */}

        <ExchangeRate />

        {/* TRANSACTIONS */}

        <section className="card p-5">

          <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">

            <div>
              <h2 className="text-lg font-semibold">
                Recent Transactions
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Manage your income and expenses
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">

              <div className="flex items-center gap-2 bg-[#09090f] border border-gray-800 rounded-xl px-3">
                <Search size={17} className="text-gray-500" />

                <input
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search transactions"
                  className="bg-transparent py-3 text-sm w-full sm:w-40"
                />
              </div>

              <div className="flex items-center gap-2">
                {[
                  { label: 'All', value: 'all' },
                  { label: 'Income', value: 'income' },
                  { label: 'Expenses', value: 'expense' }
                ].map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFilter(option.value)}
                    aria-pressed={filter === option.value}
                    className={`px-3 py-3 rounded-xl text-sm border transition-colors ${
                      filter === option.value
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'bg-[#09090f] border-gray-800 text-gray-300 hover:border-violet-500'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

            </div>

          </div>

          <div className="hidden sm:grid grid-cols-2 text-xs text-gray-500 border-b border-gray-800 pb-3 px-4">
            <span>TRANSACTION DETAILS</span>
            <span className="text-right">AMOUNT</span>
          </div>

          <div className="mt-3">

            {filteredTransactions.length > 0 ? (

              filteredTransactions.map(transaction => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  onDelete={deleteTransaction}
                />
              ))

            ) : (

              <div className="text-center py-12">
                <Search size={30} className="mx-auto text-gray-600 mb-3" />
                <p className="text-gray-400">
                  No transactions found.
                </p>
              </div>

            )}

          </div>

          <div className="border-t border-gray-800 pt-5 mt-3 flex justify-between items-center">

            <p className="text-xs text-gray-500">
              Showing {filteredTransactions.length} transactions
            </p>

            <button
              onClick={() => {
                setSearch('')
                setFilter('all')
                setActivePage('Transactions')
              }}
              className="text-sm text-violet-400 hover:text-violet-300"
            >
              View all →
            </button>

          </div>

        </section>

        <footer className="text-center text-xs text-gray-600 py-8">
          © 2026 FinTrack. Personal Finance Management.
        </footer>

      </main>

      {showModal && (
        <AddTransactionModal
          onClose={() => setShowModal(false)}
          onAdd={addTransaction}
        />
      )}

    </div>
  )
}

export default App