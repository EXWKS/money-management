import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { db } from '../db/schema'
import type { Transaction } from '../types/finance'
export const useTransactionStore = defineStore('transactions', () => {
  const transactions = ref<Transaction[]>([])

  async function load() {
    transactions.value = await db.transactions.toArray()
  }

  async function add(transaction: Omit<Transaction, 'id'>) {
    const id = crypto.randomUUID()
    await db.transactions.add({ ...transaction, id })
    await load()
  }

  async function update(transaction: Transaction) {
    await db.transactions.put(transaction)
    await load()
  }

  async function remove(id: string) {
    await db.transactions.delete(id)
    await load()
  }

  async function bulkAdd(items: Transaction[]) {
    await db.transactions.bulkPut(items)
    await load()
  }

  const sorted = computed(() =>
    [...transactions.value].sort((a, b) => b.date.localeCompare(a.date)),
  )

  return { transactions, sorted, load, add, update, remove, bulkAdd }
})
