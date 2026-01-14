  import { defineStore, acceptHMRUpdate } from 'pinia';
  import { ref,computed } from 'vue';
  import { type Stock } from 'src/Models';
  import { type StockDisplayItem } from 'src/Models';
  import { type StockHistory} from 'src/Models';
  import type { QTableProps } from 'quasar';


  export const useStockStore = defineStore('Stock', () => {
    const filter = ref('');
    const filterByName = (rows: readonly Stock[], terms: string): readonly Stock[] => {
      if (!terms) return rows;

      return rows.filter((r) => r.name.toLowerCase().includes(terms.toLowerCase()));
    };

    const pagination = ref<QTableProps['pagination']>({
      page: 1,
      rowsPerPage: 0,
    });

    const Stocks = ref<Stock[]>([
      {
        id: 1,
        name: 'นม',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 2,
        name: 'เมล็ดกาแฟ',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 3,
        name: 'ชาเขียว',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 4,
        name: 'ชาไทย',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 5,
        name: 'น้ำเเข็ง',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 6,
        name: 'น้ำเชื่อม',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 7,
        name: 'ผงโกโก้',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 8,
        name: 'นมข้นหวาน',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 9,
        name: 'นมเหยี่ยว',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 10,
        name: 'วิปครีม',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 11,
        name: 'น้ำ',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 12,
        name: 'นมข้นจืด',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 13,
        name: 'น้ำตาล',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 14,
        name: 'น้ำผึ้ง',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 15,
        name: 'ผงมัทฉะ',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 16,
        name: 'ชาดำ',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 17,
        name: 'ชาเอิร์ลเกรย์',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 18,
        name: 'คาราเมลไซรัป',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 19,
        name: 'วานิลลาไซรัป',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 20,
        name: 'เฮเซลนัท',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 21,
        name: 'ช็อกโกแลต',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 22,
        name: 'สตรอว์เบอร์รี',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 23,
        name: 'บลูเบอร์รี',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 24,
        name: 'มะม่วง',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 25,
        name: 'กล้วย',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 26,
        name: 'เลมอน',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 27,
        name: 'พีช',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 28,
        name: 'ไข่มุก',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 29,
        name: 'แป้ง',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 30,
        name: 'ไข่',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 31,
        name: 'เนย',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 32,
        name: 'น้ำตาลไอซิ่ง',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 33,
        name: 'ผงฟู',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 34,
        name: 'เบกกิ้งโซดา',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 35,
        name: 'ยีสต์ ',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 36,
        name: 'วานิลลา',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 37,
        name: 'ครีมชีส',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 38,
        name: 'อัลมอนด์',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 39,
        name: 'อบเชย',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 40,
        name: 'ฟองนม',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 41,
        name: 'คาราเมล',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 42,
        name: 'แอปเปิล',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 43,
        name: 'ชา',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 44,
        name: 'น้ำแข็ง',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 45,
        name: 'คาราเมล',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 46,
        name: 'ชีส',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 47,
        name: 'คาราเมล',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 48,
        name: 'เอสเพรสโซ',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 49,
        name: 'ไอศกรีมวานิลลา',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 50,
        name: 'แครอท',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
      {
        id: 51,
        name: 'กาแฟ',
        total: 11,
        qty: 10,
        used: 1,
        exp: '2026-01-22',
        checkdate: '2026-01-22',
      },
    ]);
    let lastId = 51;

    const history = ref<StockHistory[]>([
    {
    id: 1, // เริ่มต้นด้วยตัวเลข
    date: '11/1/2569 08:00:00',
    checker: 'Pun',
    items: [{ name: 'นม', amount: 1 }], 
    totalAmount: 1,
    }
    ]);
    const lastBillID = ref(history.value.length + 1);

    const addHistory = (record: StockHistory) => {
      const newId = lastBillID.value++;
      history.value.push({...record,id: newId});
      return newId;
    };

    const formattedStocks = computed<StockDisplayItem[]>(() => {
      return Stocks.value.map((s) => ({
        id: s.id,
        name: s.name,
        qty: s.qty,
        total: s.total,
        exp: s.exp
      }));
    });

    function addStock(s: Stock) {
      Stocks.value.push({ ...s, id: lastId++ });
    }
    function delStock(s: Stock) {
      const index = Stocks.value.findIndex((item) => {
        return s.id === item.id;
      });
      Stocks.value.splice(index, 1);
    }
    function updateStock(s: Stock) {
      const index = Stocks.value.findIndex((item) => {
        return s.id === item.id;
      });
      Stocks.value[index] = { ...s };
    }
    function getStockById(id: number) {
      return Stocks.value.find((item) => item.id === id);
    }
    //โชเอง////////
    function hasEnoughIngredients(ingredients: string[] = []) {
      return ingredients.every((ing) => {
        const stock = Stocks.value.find((s) => s.name === ing);
        return stock && stock.qty > 0;
      });
    }

    function missingIngredients(ingredients: string[] = []) {
      return ingredients.filter((ing) => {
        const stock = Stocks.value.find((s) => s.name === ing);
        return !stock || stock.qty <= 0;
      });
    }
    ////โชเอง////////

    return {
      Stocks,
      filter,
      filterByName,
      pagination,
      formattedStocks,
      addStock,
      delStock,
      updateStock,
      getStockById,
      hasEnoughIngredients,
      missingIngredients,
      history,
      addHistory
    };
  });

  if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useStockStore, import.meta.hot));
  }
