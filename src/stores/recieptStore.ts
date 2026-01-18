import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Reciept } from 'src/Models';

export const useRecieptStore = defineStore('reciept', () => {
  const reciepts = ref<Reciept[]>([]);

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