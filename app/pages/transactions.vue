<template>
  <div class="page-wrap space-y-5">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <div class="text-sm font-semibold text-teal-700">Transactions</div>
        <h1 class="mt-1 text-3xl font-semibold tracking-normal text-slate-950">取引管理</h1>
        <p class="mt-2 text-sm text-slate-500">日々の収入と支出を、一覧性の高い台帳で管理します。</p>
      </div>
      <div class="section-panel flex flex-wrap items-center gap-2 rounded-lg p-2">
        <UButton icon="i-heroicons-plus" color="neutral" @click="openAddModal">取引追加</UButton>
        <UButton icon="i-heroicons-arrow-up-tray" variant="soft" color="neutral" @click="handleCsvImport">CSV Import</UButton>
        <UButton icon="i-heroicons-arrow-down-tray" variant="soft" color="neutral" @click="handleCsvExport">CSV Export</UButton>
      </div>
    </div>

    <div class="section-panel overflow-hidden rounded-lg">
      <div class="overflow-x-auto">
      <table class="data-table min-w-full">
        <thead>
          <tr>
            <th class="px-4 py-3 text-left">日付</th>
            <th class="px-4 py-3 text-left">種別</th>
            <th class="px-4 py-3 text-left">カテゴリ</th>
            <th class="px-4 py-3 text-right">金額</th>
            <th class="px-4 py-3 text-left">支払い方法</th>
            <th class="px-4 py-3 text-center">固定費</th>
            <th class="px-4 py-3 text-left">メモ</th>
            <th class="px-4 py-3 text-center">操作</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 bg-white">
          <tr v-for="t in transactionStore.sorted" :key="t.id">
            <td class="px-4 py-3 font-mono text-sm text-slate-600">{{ t.date }}</td>
            <td class="px-4 py-3">
              <UBadge :color="t.type === 'income' ? 'success' : 'error'" variant="soft" size="xs">
                {{ t.type === 'income' ? '収入' : '支出' }}
              </UBadge>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1">
                <div class="size-2.5 rounded-full" :style="{ backgroundColor: getCategory(t.categoryId)?.color }" />
                <span class="text-sm font-medium text-slate-700">{{ getCategory(t.categoryId)?.name }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-right font-mono font-semibold" :class="t.type === 'income' ? 'text-teal-700' : 'text-rose-600'">
              {{ t.type === 'income' ? '+' : '-' }}{{ t.amount.toLocaleString() }}
            </td>
            <td class="px-4 py-3 text-sm text-slate-600">{{ t.paymentMethod || '-' }}</td>
            <td class="px-4 py-3 text-center">
              <UIcon v-if="t.fixedCost" name="i-heroicons-check-circle" class="mx-auto size-5 text-teal-600" />
              <span v-else class="text-slate-300">-</span>
            </td>
            <td class="max-w-xs truncate px-4 py-3 text-sm text-slate-500">{{ t.memo || '-' }}</td>
            <td class="px-4 py-3 text-center">
              <div class="flex items-center justify-center gap-1">
                <UButton icon="i-heroicons-pencil-square" size="xs" color="neutral" variant="soft" @click="openEditModal(t)" />
                <UButton icon="i-heroicons-trash" size="xs" color="error" variant="soft" @click="handleDelete(t.id)" />
              </div>
            </td>
          </tr>
          <tr v-if="transactionStore.sorted.length === 0">
            <td colspan="8" class="px-4 py-14 text-center text-sm text-slate-400">
              取引データがありません。「取引追加」から追加してください。
            </td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>

    <UModal v-model:open="modalOpen">
      <UCard class="section-panel">
        <template #header>
          <div class="flex items-center gap-2">
            <UIcon name="i-heroicons-pencil-square" class="size-5 text-slate-500" />
            <span class="font-semibold">{{ isEditing ? '取引編集' : '取引追加' }}</span>
          </div>
        </template>
        <div class="space-y-3">
          <UInput v-model="form.date" type="date" placeholder="日付" />
          <USelect
            v-model="form.type"
            :items="typeOptions"
            value-key="value"
            placeholder="種別"
          />
          <USelect
            v-model="form.categoryId"
            :items="categoryOptions"
            value-key="value"
            placeholder="カテゴリ"
          />
          <UInput v-model.number="form.amount" type="number" placeholder="金額" />
          <UInput v-model="form.paymentMethod" placeholder="支払い方法" />
          <label class="flex items-center gap-2">
            <UCheckbox v-model="form.fixedCost" />
            <span class="text-sm">固定費</span>
          </label>
          <UInput v-model="form.memo" placeholder="メモ" />
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="soft" color="neutral" @click="modalOpen = false">キャンセル</UButton>
            <UButton icon="i-heroicons-check" color="neutral" @click="handleSave">保存</UButton>
          </div>
        </template>
      </UCard>
    </UModal>

    <UModal v-model:open="csvModalOpen">
      <UCard class="section-panel">
        <template #header>
          <div class="flex items-center gap-2">
            <UIcon name="i-heroicons-table-cells" class="size-5 text-slate-500" />
            <span class="font-semibold">CSV プレビュー</span>
          </div>
        </template>
        <div v-if="csvErrors.length > 0" class="mb-3">
          <div class="mb-1 text-sm font-medium text-rose-600">エラーがあります:</div>
          <ul class="space-y-0.5 text-xs text-rose-500">
            <li v-for="e in csvErrors" :key="`${e.row}-${e.field}`">
              {{ e.row }}行目 {{ e.field }}: {{ e.message }}
            </li>
          </ul>
        </div>
        <div v-if="csvPreview.length > 0" class="max-h-64 overflow-auto">
          <table class="min-w-full text-xs">
            <thead>
              <tr>
                <th v-for="key in Object.keys(csvPreview[0])" :key="key" class="px-2 py-1 text-left">{{ key }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, i) in csvPreview" :key="i">
                <td v-for="(val, key) in row" :key="key" class="px-2 py-1">{{ val }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="soft" color="neutral" @click="csvModalOpen = false">キャンセル</UButton>
            <UButton icon="i-heroicons-arrow-up-tray" color="neutral" :disabled="csvErrors.length > 0" @click="handleCsvConfirm">
              {{ csvPreview.length }} 件インポート
            </UButton>
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTransactionStore } from '../stores/transactions'
import { useCategoryStore } from '../stores/categories'
import { useCsvImport, useCsvExport } from '../composables/useCsv'
import type { Transaction } from '../types/finance'

const transactionStore = useTransactionStore()
const categoryStore = useCategoryStore()

const modalOpen = ref(false)
const csvModalOpen = ref(false)
const isEditing = ref(false)
const editingId = ref<string | null>(null)

const form = ref({
  date: new Date().toISOString().split('T')[0],
  type: 'expense' as 'income' | 'expense',
  categoryId: '',
  amount: 0,
  paymentMethod: '',
  fixedCost: false,
  memo: '',
})

const typeOptions = [
  { label: '支出', value: 'expense' },
  { label: '収入', value: 'income' },
]

const categoryOptions = computed(() =>
  categoryStore.categories
    .filter((c) => c.type === form.value.type)
    .map((c) => ({ label: c.name, value: c.id })),
)

function getCategory(id: string) {
  return categoryStore.categories.find((c) => c.id === id)
}

function resetForm() {
  form.value = {
    date: new Date().toISOString().split('T')[0],
    type: 'expense',
    categoryId: '',
    amount: 0,
    paymentMethod: '',
    fixedCost: false,
    memo: '',
  }
  isEditing.value = false
  editingId.value = null
}

function openAddModal() {
  resetForm()
  modalOpen.value = true
}

function openEditModal(t: Transaction) {
  form.value = {
    date: t.date,
    type: t.type,
    categoryId: t.categoryId,
    amount: t.amount,
    paymentMethod: t.paymentMethod || '',
    fixedCost: t.fixedCost,
    memo: t.memo || '',
  }
  isEditing.value = true
  editingId.value = t.id
  modalOpen.value = true
}

async function handleSave() {
  const f = form.value
  if (!f.date || !f.categoryId || f.amount <= 0) return

  if (isEditing.value && editingId.value) {
    await transactionStore.update({
      id: editingId.value,
      ...f,
    })
  } else {
    await transactionStore.add(f)
  }
  modalOpen.value = false
}

async function handleDelete(id: string) {
  if (confirm('この取引を削除しますか？')) {
    await transactionStore.remove(id)
  }
}

// CSV
const csv = useCsvImport()
const csvExport = useCsvExport()
const csvPreview = computed(() => csv.preview.value)
const csvErrors = computed(() => csv.errors.value)

function handleCsvImport() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.csv'
  input.onchange = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    const text = await file.text()
    csv.parse(text)
    csvModalOpen.value = true
  }
  input.click()
}

async function handleCsvConfirm() {
  const valid = csv.getValidTransactions()
  if (valid.length > 0) {
    await transactionStore.bulkAdd(valid)
  }
  csvModalOpen.value = false
  csv.reset()
}

function handleCsvExport() {
  csvExport.exportTransactions(transactionStore.transactions)
}

onMounted(async () => {
  await Promise.all([
    transactionStore.load(),
    categoryStore.load(),
  ])
})
</script>
