import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref } from 'vue';
import {type Stock} from 'src/Models'

export const useStockStore = defineStore('Stock',() =>{
  const Stocks = ref<Stock[]>([
  {
    id:1,
    name:'นม',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  {
    id:2,
    name:'เมล็ดกาแฟ',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  {
    id:3,
    name:'ผงชาเขียว',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  {
    id:4,
    name:'ผงชาไทย',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  {
    id:5,
    name:'น้ำเเข็ง',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  {
    id:6,
    name:'น้ำเชื่อม',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  {
    id:7,
    name:'ผงโกโก้',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  {
    id:8,
    name:'นมข้นหวาน',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  {
    id:9,
    name:'นมเหยี่ยว',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  {
    id:10,
    name:'วิปครีม',
    total:11,
    qty:10,
    used:1,
    exp:'05-05-2025',
    checkdate:'05-04-2025'
  },
  
  
  ])
  let lastId = 10
  
  function addStock(s:Stock){
    Stocks.value.push({...s,id:lastId++})
  }
  function delStock(s:Stock){
    const index = Stocks.value.findIndex((item) => {
      return s.id === item.id
    })
    Stocks.value.splice(index,1)
  }
  function updateStock(s:Stock){
    const index = Stocks.value.findIndex((item) => {
      return s.id === item.id
    })
    Stocks.value[index] = {...s}
  }
  function getStockById(id:number){
    return Stocks.value.find((item) => item.id === id)
  }
 

  return {Stocks,addStock,delStock,updateStock,getStockById}
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStockStore, import.meta.hot));
}
