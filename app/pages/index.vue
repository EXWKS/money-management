<template>
  <div class="page-wrap space-y-6">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <div class="text-sm font-semibold text-teal-700">Dashboard</div>
        <h1 class="mt-1 text-3xl font-semibold tracking-normal text-slate-950">資産状況</h1>
        <p class="mt-2 text-sm text-slate-500">収支、貯金進捗、目標との差分をまとめて確認できます。</p>
      </div>
      <div class="section-panel flex flex-wrap items-center gap-2 rounded-lg p-2">
        <USelect
          v-model="period"
          :items="periodOptions"
          value-key="value"
          icon="i-heroicons-calendar-days"
          class="w-40"
        />
        <UInput v-if="period === 'year'" v-model="yearFilter" type="number" placeholder="年" class="w-24" />
        <template v-if="period === 'month'">
          <UInput v-model="yearFilter" type="number" placeholder="年" class="w-24" />
          <UInput v-model="monthFilter" type="number" placeholder="月" class="w-20" />
        </template>
        <template v-if="period === 'range'">
          <UInput v-model="rangeStart" type="date" class="w-40" />
          <span class="px-1 text-slate-400">-</span>
          <UInput v-model="rangeEnd" type="date" class="w-40" />
        </template>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <UCard class="kpi-card">
        <div class="mb-4 flex items-center justify-between">
          <div class="metric-label">現在貯金額</div>
          <UIcon name="i-heroicons-wallet" class="size-5 text-slate-400" />
        </div>
        <div class="amount-text text-3xl font-semibold" :class="(summary.kpi?.currentSaving ?? 0) >= 0 ? 'text-teal-700' : 'text-rose-600'">
          {{ numberFormat(summary.kpi?.currentSaving) }} 円
        </div>
      </UCard>
      <UCard class="kpi-card">
        <div class="mb-4 flex items-center justify-between">
          <div class="metric-label">目標達成率</div>
          <UIcon name="i-heroicons-flag" class="size-5 text-slate-400" />
        </div>
        <div class="amount-text text-3xl font-semibold">{{ (summary.kpi?.progress ?? 0).toFixed(1) }}%</div>
        <UProgress :value="Math.min(summary.kpi?.progress ?? 0, 100)" color="primary" class="mt-4" />
      </UCard>
      <UCard class="kpi-card">
        <div class="mb-4 flex items-center justify-between">
          <div class="metric-label">収入 - 支出</div>
          <UIcon name="i-heroicons-scale" class="size-5 text-slate-400" />
        </div>
        <div class="amount-text text-3xl font-semibold" :class="(summary.netSaving ?? 0) >= 0 ? 'text-teal-700' : 'text-rose-600'">
          {{ numberFormat(summary.netSaving) }} 円
        </div>
      </UCard>
      <UCard class="kpi-card">
        <div class="mb-4 flex items-center justify-between">
          <div class="metric-label">オントラック</div>
          <UIcon :name="summary.kpi?.onTrack ? 'i-heroicons-check-circle' : 'i-heroicons-exclamation-triangle'" class="size-5 text-slate-400" />
        </div>
        <div class="amount-text text-3xl font-semibold" :class="summary.kpi?.onTrack ? 'text-teal-700' : 'text-rose-600'">
          {{ summary.kpi?.onTrack ? '順調' : '要注意' }}
        </div>
      </UCard>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <UCard class="section-panel">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="font-semibold text-slate-950">カテゴリ別支出</span>
            <UIcon name="i-heroicons-chart-pie" class="size-5 text-slate-400" />
          </div>
        </template>
        <div class="h-64">
          <Pie :data="categoryChartData" :options="chartOptions" />
        </div>
        <div class="mt-2 space-y-1">
          <div v-for="(item, i) in safeBreakdown" :key="item?.category?.id ?? i" class="flex items-center justify-between gap-4 rounded-md px-2 py-1.5 text-sm hover:bg-slate-50">
            <div class="flex items-center gap-2">
              <div class="size-2.5 rounded-full" :style="{ backgroundColor: item.category?.color }" />
              <span class="text-slate-700">{{ item.category?.name }}</span>
            </div>
            <span class="font-mono text-slate-900">{{ numberFormat(item.amount) }} 円 ({{ (item.percentage ?? 0).toFixed(1) }}%)</span>
          </div>
        </div>
      </UCard>

      <UCard class="section-panel">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="font-semibold text-slate-950">月別収支推移</span>
            <UIcon name="i-heroicons-chart-bar-square" class="size-5 text-slate-400" />
          </div>
        </template>
        <div class="h-64">
          <Bar :data="monthlyChartData" :options="chartOptions" />
        </div>
      </UCard>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <UCard class="section-panel">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="font-semibold text-slate-950">貯金額推移</span>
            <UIcon name="i-heroicons-arrow-trending-up" class="size-5 text-slate-400" />
          </div>
        </template>
        <div class="h-64">
          <Line :data="savingChartData" :options="chartOptions" />
        </div>
      </UCard>

      <UCard class="section-panel">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="font-semibold text-slate-950">目標詳細</span>
            <UIcon name="i-heroicons-trophy" class="size-5 text-slate-400" />
          </div>
        </template>
        <div class="space-y-3 text-sm">
          <div class="flex justify-between border-b border-slate-100 pb-3">
            <span class="text-slate-500">目標貯金額</span>
            <span class="font-semibold">{{ numberFormat(summary.kpi?.targetSaving) }} 円</span>
          </div>
          <div class="flex justify-between border-b border-slate-100 pb-3">
            <span class="text-slate-500">目標期限</span>
            <span>{{ summary.kpi?.targetDate }}</span>
          </div>
          <div class="flex justify-between border-b border-slate-100 pb-3">
            <span class="text-slate-500">残り期間</span>
            <span>{{ summary.kpi?.remainingMonths ?? 0 }} ヶ月</span>
          </div>
          <div class="flex justify-between border-b border-slate-100 pb-3">
            <span class="text-slate-500">目標まで残り</span>
            <span class="font-semibold">{{ numberFormat(summary.kpi?.remaining) }} 円</span>
          </div>
          <div class="flex justify-between border-b border-slate-100 pb-3">
            <span class="text-slate-500">月次必要額</span>
            <span class="font-semibold" :class="summary.kpi?.onTrack ? 'text-teal-700' : 'text-rose-600'">
              {{ numberFormat(summary.kpi?.requiredMonthly) }} 円
            </span>
          </div>
          <div class="flex justify-between border-b border-slate-100 pb-3">
            <span class="text-slate-500">月次予算</span>
            <span>{{ numberFormat(summary.kpi?.monthlyBudget) }} 円</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">予測将来貯金額</span>
            <span class="font-semibold" :class="(summary.kpi?.projectedSaving ?? 0) >= (summary.kpi?.targetSaving ?? 0) ? 'text-teal-700' : 'text-rose-600'">
              {{ numberFormat(summary.kpi?.projectedSaving) }} 円
            </span>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Pie, Bar, Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
} from 'chart.js'
import dayjs from 'dayjs'
import { useTransactionStore } from '../stores/transactions'
import { useCategoryStore } from '../stores/categories'
import { useGoalStore } from '../stores/goals'
import { useFinanceSummary } from '../composables/useFinanceSummary'
import type { PeriodFilter } from '../types/finance'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title)

const transactionStore = useTransactionStore()
const categoryStore = useCategoryStore()
const goalStore = useGoalStore()

const period = ref<'all' | 'year' | 'month' | 'range'>('all')
const yearFilter = ref(String(dayjs().year()))
const monthFilter = ref(String(dayjs().month() + 1))
const rangeStart = ref(dayjs().startOf('month').format('YYYY-MM-DD'))
const rangeEnd = ref(dayjs().format('YYYY-MM-DD'))

const periodOptions = [
  { label: '全期間', value: 'all' },
  { label: '年指定', value: 'year' },
  { label: '月指定', value: 'month' },
  { label: '期間指定', value: 'range' },
]

const filter = computed<PeriodFilter>(() => ({
  period: period.value,
  year: period.value === 'year' || period.value === 'month' ? Number(yearFilter.value) : undefined,
  month: period.value === 'month' ? Number(monthFilter.value) : undefined,
  start: period.value === 'range' ? rangeStart.value : null,
  end: period.value === 'range' ? rangeEnd.value : null,
}))

const summary = useFinanceSummary(filter)

const numberFormat = (n: number | undefined | null) => (n ?? 0).toLocaleString()

const safeBreakdown = computed(() =>
  (summary.categoryBreakdown.value ?? []).filter((item): item is NonNullable<typeof item> => item != null),
)

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
}

const categoryChartData = computed(() => ({
  labels: (summary.categoryBreakdown.value ?? []).map((c) => c.category?.name ?? ''),
  datasets: [
    {
      data: (summary.categoryBreakdown.value ?? []).map((c) => c.amount ?? 0),
      backgroundColor: (summary.categoryBreakdown.value ?? []).map((c) => c.category?.color ?? '#ccc'),
    },
  ],
}))

const monthlyChartData = computed(() => ({
  labels: summary.monthlyTrend.value.map((m) => m.month),
  datasets: [
    {
      label: '収入',
      data: summary.monthlyTrend.value.map((m) => m.income),
      backgroundColor: '#22c55e',
    },
    {
      label: '支出',
      data: summary.monthlyTrend.value.map((m) => m.expense),
      backgroundColor: '#ef4444',
    },
  ],
}))

const savingChartData = computed(() => {
  let saving = goalStore.goal?.initialSaving ?? 0
  const data: number[] = []
  const labels: string[] = []
  for (const m of summary.monthlyTrend.value ?? []) {
    saving += (m.income ?? 0) - (m.expense ?? 0)
    data.push(saving)
    labels.push(m.month)
  }
  return {
    labels,
    datasets: [
      {
        label: '貯金額',
        data,
        borderColor: '#3b82f6',
        backgroundColor: '#3b82f6',
        fill: false,
      },
    ],
  }
})

onMounted(async () => {
  await Promise.all([
    transactionStore.load(),
    categoryStore.load(),
    goalStore.load(),
  ])
})
</script>
