import { defineStore } from 'pinia'

export type WorkingStatus = 'Working' | 'Terminated'

export type SalaryRow = {
  id: number
  name: string
  role: string
  baseSalary: number

  otHours: number
  otAmount: number

  paid: boolean
  paydate: string
  paidAmount: number
  status: WorkingStatus

  method?: 'cash' | 'bank'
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
      users.forEach(u => {
        const row = this.salaries.find(r => r.id === u.id)
        if (!row) {
          this.salaries.push({
            id: u.id,
            name: u.name,
            role: u.role,
            baseSalary: u.salary,

            otHours: 0,
            otAmount: 0,

            paid: false,
            paydate: '',
            paidAmount: 0,
            status: u.status,
          })
        } else {
          row.name = u.name
          row.role = u.role
          row.status = u.status

          if (!row.paid) {
            row.baseSalary = u.salary
          }
        }

      })
    },


    updateOT(userId: number, otHours: number) {
      const row = this.salaries.find(r => r.id === userId)
      if (!row || row.paid) return

      row.otHours = otHours
      row.otAmount = otHours * 100
    },

    paySalary(id: number, method: 'cash' | 'bank' = 'cash') {
      const row = this.salaries.find(r => r.id === id)
      if (!row || row.paid || row.status !== 'Working') return

      row.paidAmount = row.baseSalary + row.otAmount
      row.paid = true
      row.paydate = new Date().toISOString().slice(0, 10)
      row.method = method

      row.otHours = 0
      row.otAmount = 0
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
