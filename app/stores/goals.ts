import { defineStore } from 'pinia'
import { ref } from 'vue'
import { db } from '../db/schema'
import type { Goal } from '../types/finance'

export const useGoalStore = defineStore('goals', () => {
  const goal = ref<Goal>({
    targetSaving: 1000000,
    targetDate: '2027-12-31',
    initialSaving: 0,
    monthlyBudget: 100000,
  })

  async function load() {
    const stored = await db.goals.toArray()
    if (stored.length > 0) {
      goal.value = stored[0]
    }
  }

  async function save(g: Goal) {
    await db.goals.clear()
    await db.goals.add({ ...g, id: 'current' })
    goal.value = g
  }

  return { goal, load, save }
})
