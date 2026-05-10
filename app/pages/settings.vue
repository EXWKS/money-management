<template>
  <div class="page-wrap space-y-6">
    <div>
      <div class="text-sm font-semibold text-teal-700">Settings</div>
      <h1 class="mt-1 text-3xl font-semibold tracking-normal text-slate-950">設定</h1>
      <p class="mt-2 text-sm text-slate-500">カテゴリと貯金目標を、運用しやすい状態に整えます。</p>
    </div>

    <UCard class="section-panel">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-semibold text-slate-950">カテゴリ管理</span>
          <UIcon name="i-heroicons-squares-2x2" class="size-5 text-slate-400" />
        </div>
      </template>
      <div class="space-y-3">
        <div class="grid gap-2 md:grid-cols-[7rem_1fr_4rem_auto]">
          <USelect
            v-model="categoryForm.type"
            :items="[{ label: '支出', value: 'expense' }, { label: '収入', value: 'income' }]"
            value-key="value"
          />
          <UInput v-model="categoryForm.name" placeholder="カテゴリ名" class="flex-1" />
          <UInput v-model="categoryForm.color" type="color" class="p-1" />
          <UButton icon="i-heroicons-plus" color="neutral" @click="addCategory">追加</UButton>
        </div>
        <div class="grid grid-cols-1 gap-2 md:grid-cols-2">
          <div
            v-for="cat in categoryStore.categories"
            :key="cat.id"
            class="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-3"
          >
            <div class="flex items-center gap-2">
              <div class="size-3 rounded-full shadow-sm ring-2 ring-white" :style="{ backgroundColor: cat.color }" />
              <span class="text-sm font-medium text-slate-800">{{ cat.name }}</span>
              <UBadge size="xs" variant="soft">{{ cat.type === 'income' ? '収入' : '支出' }}</UBadge>
            </div>
            <UButton icon="i-heroicons-trash" size="2xs" color="error" variant="soft" @click="deleteCategory(cat.id)" />
          </div>
        </div>
      </div>
    </UCard>

    <UCard class="section-panel">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-semibold text-slate-950">目標・予算設定</span>
          <UIcon name="i-heroicons-flag" class="size-5 text-slate-400" />
        </div>
      </template>
      <div class="grid gap-4 md:grid-cols-2">
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-600">目標貯金額</label>
          <UInput v-model.number="goalForm.targetSaving" type="number" placeholder="例: 1000000" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-600">目標期限</label>
          <UInput v-model="goalForm.targetDate" type="date" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-600">初期貯金額</label>
          <UInput v-model.number="goalForm.initialSaving" type="number" placeholder="例: 0" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-600">月次予算（貯金目標）</label>
          <UInput v-model.number="goalForm.monthlyBudget" type="number" placeholder="例: 100000" />
        </div>
      </div>
      <template #footer>
        <div class="flex justify-end">
          <UButton icon="i-heroicons-check" color="neutral" @click="saveGoal">目標を保存</UButton>
        </div>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useCategoryStore } from '../stores/categories'
import { useGoalStore } from '../stores/goals'

const categoryStore = useCategoryStore()
const goalStore = useGoalStore()

const categoryForm = ref({
  type: 'expense' as 'income' | 'expense',
  name: '',
  color: '#6b7280',
})

const goalForm = ref({ ...goalStore.goal })

async function addCategory() {
  const f = categoryForm.value
  if (!f.name) return
  const id = `cat-${crypto.randomUUID().slice(0, 8)}`
  await categoryStore.add({ id, name: f.name, color: f.color, type: f.type })
  f.name = ''
}

async function deleteCategory(id: string) {
  if (confirm('このカテゴリを削除しますか？')) {
    await categoryStore.remove(id)
  }
}

async function saveGoal() {
  await goalStore.save({ ...goalForm.value })
}

onMounted(async () => {
  await Promise.all([
    categoryStore.load(),
    goalStore.load(),
  ])
  goalForm.value = { ...goalStore.goal }
})
</script>
