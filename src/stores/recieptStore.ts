import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Reciept } from 'src/Models';

export const useRecieptStore = defineStore('reciept', () => {
  const reciepts = ref<Reciept[]>([
    {
      id: '155122',
      date: '18/2/2569 21:19:34',
      items: [{ id: 1, name: 'Khawpouns Milky', amount: 1, pricePerUnit: 1000, totalPrice: 1000 }],
      subTotal: 1000,
      discount: 0,
      totalAmount: 1000,
      point: 0,
      paymentMethod: 'cash',
      cashReceived: 1000,
      cashier: 'pun',
    }


  ]);

  function addReciept(newReciept: Reciept) {
    reciepts.value.unshift(newReciept);
  }

  function getRecieptById(id: string) {
    return reciepts.value.find(b => b.id === id);
  }

  return {
    reciepts,
    addReciept,
    getRecieptById
  };
});