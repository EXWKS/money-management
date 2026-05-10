<template>
  <div class="p-4 space-y-6">
    <UCard>
      <template #header><span class="font-semibold">カテゴリ管理</span></template>
      <div class="space-y-3">
        <div class="flex gap-2">
          <USelect
            v-model="categoryForm.type"
            :items="[{ label: '支出', value: 'expense' }, { label: '収入', value: 'income' }]"
            value-key="value"
            class="w-28"
          />
          <UInput v-model="categoryForm.name" placeholder="カテゴリ名" class="flex-1" />
          <UInput v-model="categoryForm.color" type="color" class="w-16 p-1" />
          <UButton color="primary" @click="addCategory">追加</UButton>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div
            v-for="cat in categoryStore.categories"
            :key="cat.id"
            class="flex items-center justify-between p-2 rounded-lg border"
          >
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: cat.color }" />
              <span class="text-sm">{{ cat.name }}</span>
              <UBadge size="xs" variant="soft">{{ cat.type === 'income' ? '収入' : '支出' }}</UBadge>
            </div>
            <UButton icon="i-heroicons-trash" size="2xs" color="error" variant="soft" @click="deleteCategory(cat.id)" />
          </div>
        </div>
      </div>
    </UCard>

    <UCard>
      <template #header><span class="font-semibold">目標・予算設定</span></template>
      <div class="space-y-4">
        <div>
          <label class="text-sm text-gray-500">目標貯金額</label>
          <UInput v-model.number="goalForm.targetSaving" type="number" placeholder="例: 1000000" />
        </div>
        <div>
          <label class="text-sm text-gray-500">目標期限</label>
          <UInput v-model="goalForm.targetDate" type="date" />
        </div>
        <div>
          <label class="text-sm text-gray-500">初期貯金額</label>
          <UInput v-model.number="goalForm.initialSaving" type="number" placeholder="例: 0" />
        </div>
        <div>
          <label class="text-sm text-gray-500">月次予算（貯金目標）</label>
          <UInput v-model.number="goalForm.monthlyBudget" type="number" placeholder="例: 100000" />
        </div>
        <UButton color="primary" @click="saveGoal">目標を保存</UButton>
      </div>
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
