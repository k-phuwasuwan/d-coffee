import { defineStore } from 'pinia'

export type WorkingStatus = 'Working' | 'Terminated'

export type SalaryRow = {
  id: number
  name: string
  role: string
  baseSalary: number
  ot: number
  paid: boolean
  paydate: string
  paidAmount: number
  status: WorkingStatus
}

export type User = {
  id: number
  name: string
  role: string
  salary: number
  status: WorkingStatus
}

export const useSalaryStore = defineStore('salary', {
  state: () => ({
    salaries: [] as SalaryRow[]
  }),

  actions: {
    init(users: User[]) {
      if (!this.salaries.length) {
        this.salaries = users.map(u => ({
          id: u.id,
          name: u.name,
          role: u.role,
          baseSalary: u.salary,
          ot: Math.floor(Math.random() * 3000),
          paid: false,
          paydate: '',
          paidAmount: 0,
          status: u.status
        }))
      } else {
        users.forEach(u => {
          const row = this.salaries.find(r => r.id === u.id)
          if (row) row.status = u.status
        })
      }
    },

    paySalary(id: number) {
      const row = this.salaries.find(r => r.id === id)
      if (!row || row.paid || row.status !== 'Working') return

      row.paidAmount = row.baseSalary + row.ot
      row.paid = true
      row.paydate = new Date().toISOString().slice(0, 10)
      row.ot = 0
    },

    updateStatus(id: number, status: WorkingStatus) {
      const row = this.salaries.find(r => r.id === id)
      if (row) row.status = status
    }
  },

  getters: {
    unpaid: state => state.salaries.filter(r => !r.paid),
    byId: state => (id: number) =>
      state.salaries.find(r => r.id === id)
  }
})