import { defineStore } from 'pinia';
import { ref } from 'vue';
import { type ExpenseReport } from 'src/Models';

export const useAttendanceStore = defineStore('expenseReport', () => {
  const ExpenseReportList = ref<ExpenseReport[]>([
    {
      id: 1,
      date: '2026-01-03',
      description: '',
      amount: 0,
      category: 'BuyStock',
    },
  ]);

  return { ExpenseReportList };
});
