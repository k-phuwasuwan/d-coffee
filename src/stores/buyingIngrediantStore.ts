import { defineStore } from "pinia";
import { useStockStore } from "./stockStore";
import type { BuyIngrediantHistory,Stock } from 'src/Models';




export const useBuyinInStore = defineStore('purchase',{
    

    state: () => ({
    buyIngrediantHistory : [{
      id: 1, 
      date: '15/5/2569 10:30:00',
      shopName: 'แม็คโคร สาขาแจ้งวัฒนะ',
      items: [
        { name: 'นม', amount: 10, pricePerUnit: 95, total: 950 },
        { name: 'เมล็ดกาแฟ', amount: 5, pricePerUnit: 350, total: 1750 }
      ],
      netTotal: 2700,
      status: 'สำเร็จ', 
      buyerName: 'Pun'
    },] as BuyIngrediantHistory[],
    }),


    getters: {totalSpend: (state) => {
    return state.buyIngrediantHistory
      .filter(h => h.status === 'สำเร็จ')
      .reduce((sum, order) => sum + order.netTotal, 0);
    },
    nextBillId: (state) => {
      if (state.buyIngrediantHistory.length === 0) return 1;
      return Math.max(...state.buyIngrediantHistory.map(h => h.id)) + 1;
    }
},


    
    actions:{
         confirmPurchase(newOrder:BuyIngrediantHistory){
            const stockStore  = useStockStore()

            //save new order
            this.buyIngrediantHistory.push(newOrder)
            if(newOrder.status === 'สำเร็จ'){
                newOrder.items.forEach(item =>{
                    stockStore.addQty(item.name, item.amount)
                })
            }
        },
        updateStatus(orderId: number, newStatus: 'สำเร็จ' | 'ยกเลิก',reason?: string) {
        const stockStore = useStockStore();
        const order = this.buyIngrediantHistory.find(h => h.id === orderId);

        if (order && order.status !== newStatus) {
            if (newStatus === 'สำเร็จ') {
            order.items.forEach(item => stockStore.addQty(item.name, item.amount));
            }
            else if (newStatus === 'ยกเลิก' && order.status === 'สำเร็จ') {
               order.items.forEach( item => stockStore.addQty(item.name, -item.amount))
            }
            
            order.status = newStatus;
            if (reason) order.cancelReason = reason;
            }
        },
        filterByName(rows: readonly Stock[], terms: string): readonly Stock[] {
        if (!terms) return rows;
        return rows.filter((r) => r.name.toLowerCase().includes(terms.toLowerCase()));
        },
        cancelPurchase(orderId: number, reason: string) {
        this.updateStatus(orderId, 'ยกเลิก', reason);
        },
        confirmReceive(orderId: number) {
        this.updateStatus(orderId, 'สำเร็จ');
        },
    }
})
    