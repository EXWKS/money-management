import { ref } from 'vue'
import Papa from 'papaparse'
import { z } from 'zod'
import type { Transaction, Category } from '../types/finance'

const transactionSchema = z.object({
  id: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '日付は YYYY-MM-DD 形式で入力してください'),
  type: z.enum(['income', 'expense']),
  categoryId: z.string().min(1, 'カテゴリIDは必須です'),
  amount: z.coerce.number().positive('金額は正の数値で入力してください'),
  memo: z.string().optional(),
  paymentMethod: z.string().optional(),
  fixedCost: z
    .union([z.boolean(), z.string()])
    .transform((v) => (typeof v === 'string' ? v.toLowerCase() === 'true' || v === '1' : v)),
})

export interface CsvRowError {
  row: number
  field: string
  message: string
}

export function useCsvImport() {
  const preview = ref<Record<string, unknown>[]>([])
  const errors = ref<CsvRowError[]>([])
  const isValid = ref(false)

  function parse(content: string) {
    const result = Papa.parse(content, { header: true, skipEmptyLines: true })
    preview.value = result.data as Record<string, unknown>[]
    errors.value = []
    isValid.value = true

    result.data.forEach((row: unknown, i: number) => {
      const parsed = transactionSchema.safeParse(row)
      if (!parsed.success) {
        isValid.value = false
        for (const issue of parsed.error.issues) {
          errors.value.push({
            row: i + 2,
            field: String(issue.path[0] || 'unknown'),
            message: issue.message,
          })
        }
      }
    })
  }

  function getValidTransactions(): Transaction[] {
    return preview.value
      .map((row) => {
        const parsed = transactionSchema.safeParse(row)
        if (parsed.success) {
          return {
            ...parsed.data,
            id: parsed.data.id || crypto.randomUUID(),
          } as Transaction
        }
        return null
      })
      .filter((t): t is Transaction => t !== null)
  }

  function reset() {
    preview.value = []
    errors.value = []
    isValid.value = false
  }

  return { preview, errors, isValid, parse, getValidTransactions, reset }
}

export function useCsvExport() {
  function exportTransactions(transactions: Transaction[]) {
    const csv = Papa.unparse(
      transactions.map((t) => ({
        date: t.date,
        type: t.type,
        categoryId: t.categoryId,
        amount: t.amount,
        memo: t.memo || '',
        paymentMethod: t.paymentMethod || '',
        fixedCost: t.fixedCost,
      })),
    )
    download(csv, 'transactions.csv')
  }

  function exportCategories(categories: Category[]) {
    const csv = Papa.unparse(categories)
    download(csv, 'categories.csv')
  }

  function download(csv: string, filename: string) {
    const blob = new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return { exportTransactions, exportCategories }
}
