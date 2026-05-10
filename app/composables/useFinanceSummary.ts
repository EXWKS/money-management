import { computed } from 'vue'
import dayjs from 'dayjs'
import { useTransactionStore } from '../stores/transactions'
import { useCategoryStore } from '../stores/categories'
import { useGoalStore } from '../stores/goals'
import type { KpiData, PeriodFilter } from '../types/finance'

function safeArray<T>(arr: T[] | undefined | null): T[] {
  return Array.isArray(arr) ? arr : []
}

export function useFinanceSummary(filter: import('vue').Ref<PeriodFilter>) {
  const transactionStore = useTransactionStore()
  const categoryStore = useCategoryStore()
  const goalStore = useGoalStore()

  function safeGoal() {
    const g = goalStore.goal
    return g ?? { targetSaving: 0, targetDate: '', initialSaving: 0, monthlyBudget: 0 }
  }

  const filtered = computed(() => {
    try {
      const list = safeArray(transactionStore.transactions)
      const f = filter.value
      if (!f || f.period === 'all') return list
      return list.filter((t) => {
        if (!t?.date) return false
        const d = dayjs(t.date)
        if (f.period === 'year' && f.year) return d.year() === f.year
        if (f.period === 'month' && f.year && f.month) return d.year() === f.year && d.month() + 1 === f.month
        if (f.period === 'range' && f.start && f.end) return d.isAfter(dayjs(f.start).subtract(1, 'day')) && d.isBefore(dayjs(f.end).add(1, 'day'))
        return true
      })
    } catch {
      return []
    }
  })

  const totalIncome = computed(() => filtered.value.reduce((s, t) => (t?.type === 'income' ? s + (t?.amount ?? 0) : s), 0))
  const totalExpense = computed(() => filtered.value.reduce((s, t) => (t?.type === 'expense' ? s + (t?.amount ?? 0) : s), 0))
  const netSaving = computed(() => totalIncome.value - totalExpense.value)

  const categoryBreakdown = computed(() => {
    try {
      const cats = safeArray(categoryStore.categories)
      const map = new Map<string, number>()
      for (const t of filtered.value) {
        if (t?.type === 'expense' && t.categoryId && t.amount) {
          map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount)
        }
      }
      const total = totalExpense.value

      return cats
        .filter((c) => c && c.type === 'expense')
        .map((c) => ({
          category: c,
          amount: map.get(c.id) || 0,
          percentage: total > 0 ? ((map.get(c.id) || 0) / total) * 100 : 0,
        }))
        .filter((item) => item && item.category && item.amount > 0)
        .sort((a, b) => b.amount - a.amount)
    } catch {
      return []
    }
  })

  const monthlyTrend = computed(() => {
    try {
      const map = new Map<string, { income: number; expense: number }>()
      for (const t of safeArray(transactionStore.transactions)) {
        if (!t?.date) continue
        const key = dayjs(t.date).format('YYYY-MM')
        const entry = map.get(key) || { income: 0, expense: 0 }
        if (t.type === 'income') entry.income += t.amount ?? 0
        else entry.expense += t.amount ?? 0
        map.set(key, entry)
      }
      return Array.from(map.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, v]) => ({ month, ...v }))
    } catch {
      return []
    }
  })

  const currentSaving = computed(() => {
    try {
      const g = safeGoal()
      let saving = g.initialSaving ?? 0
      for (const t of safeArray(transactionStore.transactions)) {
        if (!t) continue
        if (t.type === 'income') saving += t.amount ?? 0
        else saving -= t.amount ?? 0
      }
      return saving
    } catch {
      return 0
    }
  })

  const kpi = computed<KpiData>(() => {
    try {
      const g = safeGoal()
      const targetSaving = g.targetSaving ?? 0
      const targetDate = g.targetDate ?? ''
      const initialSaving = g.initialSaving ?? 0
      const monthlyBudget = g.monthlyBudget ?? 0

      const saving = currentSaving.value
      const remaining = Math.max(0, targetSaving - saving)
      const now = dayjs()
      const target = dayjs(targetDate)
      const remainingMonths = target.isValid() ? Math.max(1, target.diff(now, 'month')) : 1

      const list = safeArray(transactionStore.transactions)
      const totalIncomeAll = list.filter((t) => t?.type === 'income').reduce((s, t) => s + (t?.amount ?? 0), 0)
      const totalExpenseAll = list.filter((t) => t?.type === 'expense').reduce((s, t) => s + (t?.amount ?? 0), 0)
      const avgMonthlyIncome = totalIncomeAll / Math.max(1, remainingMonths)
      const avgMonthlyExpense = totalExpenseAll / Math.max(1, remainingMonths)
      const projectedSaving = saving + (avgMonthlyIncome - avgMonthlyExpense) * remainingMonths
      const requiredMonthly = remaining / remainingMonths

      return {
        targetSaving,
        targetDate,
        initialSaving,
        monthlyBudget,
        currentSaving: saving,
        progress: targetSaving > 0 ? (saving / targetSaving) * 100 : 0,
        remaining,
        remainingMonths,
        requiredMonthly,
        onTrack: requiredMonthly <= monthlyBudget,
        projectedSaving,
      }
    } catch {
      return {
        targetSaving: 0, targetDate: '', initialSaving: 0, monthlyBudget: 0,
        currentSaving: 0, progress: 0, remaining: 0, remainingMonths: 1,
        requiredMonthly: 0, onTrack: false, projectedSaving: 0,
      }
    }
  })

  return {
    filtered,
    totalIncome,
    totalExpense,
    netSaving,
    categoryBreakdown,
    monthlyTrend,
    currentSaving,
    kpi,
  }
}
