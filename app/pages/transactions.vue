<template>
  <div class="p-4 space-y-4">
    <UDashboardToolbar>
      <template #left>
        <UButton color="primary" @click="openAddModal">+ 取引追加</UButton>
        <UButton variant="soft" @click="handleCsvImport">CSV Import</UButton>
        <UButton variant="soft" @click="handleCsvExport">CSV Export</UButton>
      </template>
    </UDashboardToolbar>

    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">日付</th>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">種別</th>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">カテゴリ</th>
            <th class="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">金額</th>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">支払い方法</th>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">固定費</th>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">メモ</th>
            <th class="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">操作</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="t in transactionStore.sorted" :key="t.id" class="hover:bg-gray-50">
            <td class="px-4 py-2">{{ t.date }}</td>
            <td class="px-4 py-2">
              <UBadge :color="t.type === 'income' ? 'success' : 'error'" variant="soft" size="xs">
                {{ t.type === 'income' ? '収入' : '支出' }}
              </UBadge>
            </td>
            <td class="px-4 py-2">
              <div class="flex items-center gap-1">
                <div class="w-2 h-2 rounded-full" :style="{ backgroundColor: getCategory(t.categoryId)?.color }" />
                {{ getCategory(t.categoryId)?.name }}
              </div>
            </td>
            <td class="px-4 py-2 text-right font-mono" :class="t.type === 'income' ? 'text-green-600' : 'text-red-600'">
              {{ t.amount.toLocaleString() }}
            </td>
            <td class="px-4 py-2">{{ t.paymentMethod || '-' }}</td>
            <td class="px-4 py-2 text-center">{{ t.fixedCost ? '✓' : '-' }}</td>
            <td class="px-4 py-2 max-w-xs truncate">{{ t.memo || '-' }}</td>
            <td class="px-4 py-2 text-center">
              <div class="flex items-center justify-center gap-1">
                <UButton icon="i-heroicons-pencil-square" size="xs" variant="soft" @click="openEditModal(t)" />
                <UButton icon="i-heroicons-trash" size="xs" color="error" variant="soft" @click="handleDelete(t.id)" />
              </div>
            </td>
          </tr>
          <tr v-if="transactionStore.sorted.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-gray-400">
              取引データがありません。「取引追加」から追加してください。
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <UModal v-model:open="modalOpen">
      <UCard>
        <template #header>
          <span class="font-semibold">{{ isEditing ? '取引編集' : '取引追加' }}</span>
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
            <UButton variant="soft" @click="modalOpen = false">キャンセル</UButton>
            <UButton color="primary" @click="handleSave">保存</UButton>
          </div>
        </template>
      </UCard>
    </UModal>

    <UModal v-model:open="csvModalOpen">
      <UCard>
        <template #header>
          <span class="font-semibold">CSV プレビュー</span>
        </template>
        <div v-if="csvErrors.length > 0" class="mb-3">
          <div class="text-sm font-medium text-red-600 mb-1">エラーがあります:</div>
          <ul class="text-xs text-red-500 space-y-0.5">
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
            <UButton variant="soft" @click="csvModalOpen = false">キャンセル</UButton>
            <UButton color="primary" :disabled="csvErrors.length > 0" @click="handleCsvConfirm">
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
