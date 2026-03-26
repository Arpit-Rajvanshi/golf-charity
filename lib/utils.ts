import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatMonth(monthStr: string): string {
  const [year, month] = monthStr.split('-')
  const date = new Date(parseInt(year), parseInt(month) - 1, 1)
  return date.toLocaleDateString('en-IE', { year: 'numeric', month: 'long' })
}

export function getCurrentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function generateRandomNumbers(count: number, min: number, max: number): number[] {
  const nums = new Set<number>()
  while (nums.size < count) {
    nums.add(Math.floor(Math.random() * (max - min + 1)) + min)
  }
  return Array.from(nums).sort((a, b) => a - b)
}

export function countMatches(userScores: number[], drawNumbers: number[]): number {
  const drawSet = new Set(drawNumbers)
  return userScores.filter((s) => drawSet.has(s)).length
}

export function calculatePrizes(
  totalPool: number,
  tierCounts: { five: number; four: number; three: number }
): { five: number; four: number; three: number } {
  const jackpot = totalPool * 0.4
  const tier4 = totalPool * 0.35
  const tier3 = totalPool * 0.25

  return {
    five: tierCounts.five > 0 ? jackpot / tierCounts.five : 0,
    four: tierCounts.four > 0 ? tier4 / tierCounts.four : 0,
    three: tierCounts.three > 0 ? tier3 / tierCounts.three : 0,
  }
}

export const SUBSCRIPTION_PRICES = {
  monthly: 20, // EUR 20/month
  yearly: 200, // EUR 200/year
}
