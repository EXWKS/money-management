import { defineStore } from 'pinia'
import { ref } from 'vue'
import { db } from '../db/schema'
import type { Category } from '../types/finance'

const defaultCategories: Category[] = [
  { id: 'cat-salary', name: '給料', color: '#22c55e', type: 'income' },
  { id: 'cat-side', name: '副収入', color: '#16a34a', type: 'income' },
  { id: 'cat-rent', name: '家賃', color: '#ef4444', type: 'expense' },
  { id: 'cat-food', name: '食費', color: '#f97316', type: 'expense' },
  { id: 'cat-transport', name: '交通費', color: '#eab308', type: 'expense' },
  { id: 'cat-utility', name: '光熱費', color: '#06b6d4', type: 'expense' },
  { id: 'cat-entertainment', name: '娯楽', color: '#a855f7', type: 'expense' },
  { id: 'cat-other', name: 'その他', color: '#6b7280', type: 'expense' },
]

export const useCategoryStore = defineStore('categories', () => {
  const categories = ref<Category[]>([])

  async function load() {
    const stored = await db.categories.toArray()
    if (stored.length === 0) {
      await db.categories.bulkAdd(defaultCategories)
      categories.value = defaultCategories
    } else {
      categories.value = stored
    }
  }

  async function add(category: Category) {
    await db.categories.add(category)
    await load()
  }

  async function update(category: Category) {
    await db.categories.put(category)
    await load()
  }

  async function remove(id: string) {
    await db.categories.delete(id)
    await load()
  }

  return { categories, load, add, update, remove }
})
