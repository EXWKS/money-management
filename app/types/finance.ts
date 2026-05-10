export interface Transaction {
  id: string
  date: string
  type: 'income' | 'expense'
  categoryId: string
  amount: number
  memo?: string
  paymentMethod?: string
  fixedCost: boolean
}

export interface Category {
  id: string
  name: string
  color: string
  type: 'income' | 'expense'
}

export interface Goal {
  targetSaving: number
  targetDate: string
  initialSaving: number
  monthlyBudget: number
}

export interface TransactionSummary {
  totalIncome: number
  totalExpense: number
  netSaving: number
  categoryBreakdown: { category: Category; amount: number; percentage: number }[]
  monthlyTrend: { month: string; income: number; expense: number }[]
  yearlyTrend: { year: string; income: number; expense: number }[]
  currentSaving: number
}

export interface KpiData {
  targetSaving: number
  targetDate: string
  initialSaving: number
  monthlyBudget: number
  currentSaving: number
  progress: number
  remaining: number
  remainingMonths: number
  requiredMonthly: number
  onTrack: boolean
  projectedSaving: number
}

export interface PeriodFilter {
  start: string | null
  end: string | null
  period: 'all' | 'year' | 'month' | 'range'
  year?: number
  month?: number
}
