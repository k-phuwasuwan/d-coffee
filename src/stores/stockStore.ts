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
        unit:'เเกลลอน',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 2,
        name: 'เมล็ดกาแฟ',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 3,
        name: 'ชาเขียว',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 4,
        name: 'ชาไทย',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 5,
        name: 'น้ำเเข็ง',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ถุง',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 6,
        name: 'น้ำเชื่อม',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ลิตร',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 7,
        name: 'ผงโกโก้',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 8,
        name: 'นมข้นหวาน',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กระป๋อง',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 9,
        name: 'นมเหยี่ยว',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กระป๋อง',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 10,
        name: 'วิปครีม',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 11,
        name: 'น้ำ',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ลิตร',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 12,
        name: 'นมข้นจืด',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กระป๋อง',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 13,
        name: 'น้ำตาล',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 14,
        name: 'น้ำผึ้ง',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 15,
        name: 'ผงมัทฉะ',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 16,
        name: 'ชาดำ',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 17,
        name: 'ชาเอิร์ลเกรย์',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 18,
        name: 'คาราเมลไซรัป',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 19,
        name: 'วานิลลาไซรัป',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 20,
        name: 'เฮเซลนัท',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 21,
        name: 'ช็อกโกแลต',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 22,
        name: 'สตรอว์เบอร์รี',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 23,
        name: 'บลูเบอร์รี',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 24,
        name: 'มะม่วง',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 25,
        name: 'กล้วย',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 26,
        name: 'เลมอน',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 27,
        name: 'พีช',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 28,
        name: 'ไข่มุก',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 29,
        name: 'แป้ง',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 30,
        name: 'ไข่',
        total: 11,
        qty: 10,
        used: 1,
        unit:'เเผง',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 31,
        name: 'เนย',
        total: 11,
        qty: 10,
        used: 1,
        unit:'เเพ็ค',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 32,
        name: 'น้ำตาลไอซิ่ง',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 33,
        name: 'ผงฟู',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 34,
        name: 'เบกกิ้งโซดา',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 35,
        name: 'ยีสต์ ',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 36,
        name: 'วานิลลา',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 37,
        name: 'ครีมชีส',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 38,
        name: 'อัลมอนด์',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 39,
        name: 'อบเชย',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 40,
        name: 'ฟองนม',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 41,
        name: 'สตอว์เบอรี่ไซหรัป',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 42,
        name: 'แอปเปิลไซหรัป',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 43,
        name: 'โยเกิร์ต',
        total: 11,
        qty: 10,
        used: 1,
        unit:'เเพ็ค',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 44,
        name: 'บลูเบอรี่ไซหรัป',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 45,
        name: 'น้ำส้ม',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 46,
        name: 'ชีส',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กิโลกรัม',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 47,
        name: 'เฮลลูบอย',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 48,
        name: 'เอสเพรสโซ',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 49,
        name: 'ไอศกรีมวานิลลา',
        total: 11,
        qty: 10,
        used: 1,
        unit:'กล่อง',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 50,
        name: 'แครอท',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
      {
        id: 51,
        name: 'กาแฟ',
        total: 11,
        qty: 10,
        used: 1,
        unit:'ขวด',
        exp: '2026-05-22',
        checkdate: '2026-01-15',
      },
    ]);
    let lastId = 51;

    const history = ref<StockHistory[]>([
    {
    id: 1,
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

    function addQty(name:string,amount:number){
      const index = Stocks.value.findIndex((item) => 
      { return item.name === name});
     if (index !== -1) {
      const currentItem = Stocks.value[index];

      if(currentItem){
        const currentQty = Number(currentItem.qty) || 0; 
        const newQty = currentQty + Number(amount);
        Stocks.value[index] = {...currentItem,qty: Number(newQty.toFixed(2))
      }; 
      }
      
      
    } else {
      console.warn(`ไม่พบวัตถุดิบชื่อ: ${name}`);
    }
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
      addHistory,
      addQty
    };
  });

  if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useStockStore, import.meta.hot));
  }
