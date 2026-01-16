import { defineStore } from "pinia";
import { useStockStore } from "./stockStore";
import type { BuyIngrediantHistory } from 'src/Models';



export const useBuyinInStore = defineStore('purchase',{
    state: () => ({
        buyIngrediantHistory : [] as BuyIngrediantHistory[],
    }),
    actions:{
        confirmPurchase(newOrder:BuyIngrediantHistory){
            const stockStore  = useStockStore()

            //save new order
            this.buyIngrediantHistory.push(newOrder)
            if(newOrder.status === 'success'){
                newOrder.items.forEach(item =>{
                    stockStore.addQty(item.name, item.amount)
                })
            }
        }
    }
})
    