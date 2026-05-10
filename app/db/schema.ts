import Dexie, { type EntityTable } from 'dexie'
import type { Transaction, Category, Goal } from '../types/finance'

export class FinanceDB extends Dexie {
  transactions!: EntityTable<Transaction, 'id'>
  categories!: EntityTable<Category, 'id'>
  goals!: EntityTable<Goal, 'id'>

  constructor() {
    super('FinanceDB')
    this.version(1).stores({
      transactions: 'id, date, type, categoryId',
      categories: 'id, type',
      goals: 'id',
    })
  }
}

export const db = new FinanceDB()
