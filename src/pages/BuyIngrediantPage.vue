<template>
    <q-page padding>
        <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
                <q-input class="searchBar q-mb-md" rounded outlined v-model="filter" dense debounce="300"
                    placeholder="ค้นหาชื่อวัตถุดิบ">
                    <template #append><q-icon name="search" /></template>
                </q-input>
                <q-table title="โปรดเลือกวัตถุดิบที่จะสั่งซื้อ" :rows="checkStocks" :columns="stockColumns"
                    :filter="filter" @row-click="onAddToList" class="cursor-pointer shadow-2"
                    v-model:pagination="pagination" :rows-per-page-options="[0]" style="height: 628px;"
                    table-header-class="bg-primary text-white">
                    <template v-slot:body-cell-qty="props">
                        <q-td :props="props" class="text-right">
                            <q-badge v-if="props.row.qty === 0" color="negative" outline>Out of Stock</q-badge>
                            <div v-else>
                                <span class="text-bold text-subtitle1">{{ props.row.qty.toFixed(2) }}</span>
                                <small class="q-ml-xs text-grey-7">{{ getUnit(props.row.name) }}</small>
                            </div>
                        </q-td>
                    </template>
                </q-table>
            </div>

            <div class="col-12 col-md-6">
                <q-card class="shadow-2 border-primary">
                    <q-card-section class="bg-primary text-white row items-center">
                        <div class="text-h6">ใบเสร็จจัดซื้อสินวัตถุดิบ</div>
                        <q-space />
                        <q-select v-model="orderStatus" :options="['กำลังจัดส่ง', 'สำเร็จ']" dark dense outlined
                            label="สถานะ" style="width: 150px" />
                    </q-card-section>

                    <q-card-section class="q-gutter-sm">
                        <div class="row q-col-gutter-sm">
                            <q-input v-model="shopName" label="ชื่อร้านค้า *" outlined dense class="col-6"
                                :rules="[val => !!val || 'จำเป็น']" />
                            <q-input v-model="shopPhone" label="เบอร์โทร *" outlined dense class="col-6" :rules="[val => !!val || 'จำเป็นต้องกรอก',
                            val => /^0[0-9]{9}$/.test(val) || 'รูปแบบเบอร์โทรไม่ถูกต้อง']" />
                            <q-input v-model="location" label="สถานที่ซื้อ" outlined dense class="col-12"
                                :rules="[val => !!val || 'จำเป็น']" />
                        </div>
                    </q-card-section>

                    <q-separator />

                    <q-card-section class="q-pa-none">
                        <q-scroll-area style="height: 190px">
                            <div v-if="buyItems.length === 0" class="text-center q-pa-xl text-grey-5">
                                ยังไม่มีรายการที่เลือก
                            </div>
                            <div v-for="(item, index) in buyItems" :key="index" class="q-pa-md border-bottom">
                                <div class="row items-center justify-between">
                                    <div class="text-bold text-primary">{{ item.name }}</div>
                                    <q-btn icon="close" flat round dense color="negative" @click="removeItem(index)" />
                                </div>
                                <div class="row q-col-gutter-sm q-mt-xs">
                                    <q-input v-model.number="item.amount" type="number" label="จำนวน(หน่วย)" outlined
                                        dense class="col-4" />
                                    <q-input v-model.number="item.pricePerUnit" type="number" label="ราคา/หน่วย"
                                        outlined dense class="col-4" prefix="฿" :rules="[val => !!val || 'จำเป็น']" />
                                    <div class="col-4 text-right self-center">
                                        <div class="text-caption text-grey">รวม</div>
                                        <div class="text-bold">฿{{ (item.amount * item.pricePerUnit) }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </q-scroll-area>
                    </q-card-section>

                    <q-card-section class="bg-grey-2 q-pa-md">
                        <div class="row justify-between q-mb-xs">
                            <span>รวมยอดสินค้า:</span>
                            <span class="text-bold">฿{{ subTotal }}</span>
                        </div>
                        <div class="row items-center justify-between q-mb-sm">
                            <span>ส่วนลดทั้งหมด:</span>
                            <q-input v-model.number="discount" type="number" dense outlined bg-color="white"
                                style="width: 120px" prefix="฿"
                                :rules="[val => val <= subTotal || 'ส่วนลดเกินยอดรวม']" />
                        </div>
                        <q-separator class="q-my-sm" />
                        <div class="row justify-between q-mb-xs">
                            <span>จำนวนรายการ:</span>
                            <span class="text-bold">{{ totalItems }} รายการ</span>
                        </div>
                        <div class="row justify-between text-h5 text-bold text-primary">
                            <span>ยอดรวมสุทธิ:</span>
                            <span>฿{{ netTotal }}</span>
                        </div>
                    </q-card-section>

                    <q-card-actions class="q-pa-md">
                        <q-btn unelevated color="primary" label="ยืนยันการจัดซื้อ" class="full-width text-bold"
                            size="lg" :disabled="buyItems.length === 0 || !shopName" @click="handleConfirm" />
                    </q-card-actions>
                </q-card>
            </div>
        </div>

        <div class="col-12 q-mt-xl">
            <div class="text-h5 text-bold q-mb-md">ประวัติการสั่งซื้อล่าสุด
                <q-btn color="secondary" icon="summarize" label="รายงานสรุปยอดสั่งซื้อวันนี้"
                    @click="showSummaryReport = true" padding="sm lg" style="margin-left: 688px;" />
            </div>

            <q-table :rows="buyStore.buyIngrediantHistory" :columns="historyColumns" row-key="id" flat bordered
                table-header-class="bg-primary text-white shadow-2">

                <template v-slot:body="props">
                    <q-tr :props="props">
                        <q-td v-for="col in props.cols" :key="col.name" :props="props">

                            <template v-if="col.name === 'status'">
                                <q-badge :color="props.row.status === 'สำเร็จ' ? 'positive' :
                                    (props.row.status === 'ยกเลิก' ? 'negative' : 'warning')
                                    ">
                                    {{ props.row.status === 'สำเร็จ' ? 'สำเร็จ' :
                                        (props.row.status === 'ยกเลิก' ? 'ยกเลิก' : 'รอรับของ')
                                    }}
                                </q-badge>
                            </template>

                            <template v-else-if="col.name === 'operation'">
                                <div class="row justify-center q-gutter-xs">

                                    <q-btn v-if="props.row.status === 'กำลังจัดส่ง'" flat round color="positive"
                                        icon="check_circle" @click="receiveOrder(props.row)">
                                        <q-tooltip>ยืนยันได้รับของ</q-tooltip>
                                    </q-btn>

                                    <q-btn flat round color="primary"
                                        :icon="props.expand ? 'expand_less' : 'expand_more'"
                                        @click="props.expand = !props.expand">
                                        <q-tooltip>ดูรายละเอียด</q-tooltip>
                                    </q-btn>


                                    <q-btn v-if="props.row.status !== 'ยกเลิก'" flat round color="negative"
                                        icon="delete" @click="cancelOrder(props.row)">
                                        <q-tooltip>ยกเลิกบิล</q-tooltip>
                                    </q-btn>

                                    <q-btn flat round color="grey-7" icon="print" @click="rePrintOrder(props.row)">
                                        <q-tooltip>พิมพ์ใบเสร็จ</q-tooltip>
                                    </q-btn>
                                </div>
                            </template>

                            <template v-else>
                                {{ col.value }}
                            </template>
                        </q-td>
                    </q-tr>

                    <q-tr v-show="props.expand" :props="props">
                        <q-td colspan="100%" class="bg-grey-1">
                            <q-card flat bordered class="q-ma-sm">
                                <q-card-section class="row items-center justify-between q-py-sm bg-white">
                                    <div class="text-subtitle2 text-bold text-primary">
                                        🛒 รายละเอียดบิล #{{ props.row.id }} ({{ props.row.items.length }} รายการ)
                                    </div>

                                    <q-btn v-if="props.row.status !== 'ยกเลิก'" flat dense icon="delete"
                                        label="ยกเลิกบิลนี้" color="negative" @click="cancelOrder(props.row)" />
                                </q-card-section>

                                <q-separator />

                                <div v-if="props.row.status === 'ยกเลิก'"
                                    class="q-pa-md bg-red-1 text-negative q-mb-xs">
                                    <div class="row items-center">
                                        <q-icon name="report_problem" size="sm" class="q-mr-sm" />
                                        <div>
                                            <div class="text-bold">บิลนี้ถูกยกเลิก</div>
                                            <div class="text-caption">สาเหตุ: {{ props.row.cancelReason || '-' }}</div>
                                        </div>
                                    </div>
                                </div>

                                <q-card-section class="q-pa-none">
                                    <div v-for="(item, idx) in props.row.items" :key="idx"
                                        class="row justify-between q-pa-md border-bottom bg-white">
                                        <div>
                                            <div class="text-bold">{{ item.name }}</div>
                                            <div class="text-caption text-grey">@ ฿{{ item.pricePerUnit }}</div>
                                        </div>
                                        <div class="text-right">
                                            <div class="text-bold">x {{ item.amount }}</div>
                                            <div class="text-primary text-bold">฿{{ item.total.toLocaleString() }}</div>
                                        </div>
                                    </div>
                                    <div class="row justify-end q-pa-md bg-grey-2">
                                        <div class="text-bold">ยอดสุทธิ: ฿{{ props.row.netTotal.toLocaleString() }}
                                        </div>
                                    </div>
                                </q-card-section>
                            </q-card>
                        </q-td>
                    </q-tr>
                </template>
            </q-table>
        </div>

        <q-dialog v-model="showReport" persistent>
            <q-card style="width: 480px; border-radius: 15px;">
                <q-card-section class="bg-secondary text-white row items-center no-print">
                    <div class="text-h6">บันทึกสำเร็จ</div>
                    <q-space />
                    <q-btn icon="close" flat round dense v-close-popup />
                </q-card-section>

                <q-card-section class="q-pa-xl printable-area">
                    <div class="text-center">
                        <div class="text-h4 text-bold">PURCHASE RECEIPT</div>
                        <div class="text-subtitle2 q-mt-xs">เลขที่อ้างอิง: #{{ reportId }}</div>
                        <div class="text-caption text-grey-7 q-mt-sm">
                            วันที่: {{ formatDateTh(reportDate) }} <br>
                            ร้านค้า: {{ reportShop }} <br>
                            ผู้ซื้อ: {{ currentUser }}<br>
                            เบอร์โทร: {{ reportTel }}
                        </div>
                    </div>

                    <q-separator dashed color="black" class="q-my-lg" />

                    <div class="row text-bold q-mb-md border-bottom-thick">
                        <div class="col-6">รายการ</div>
                        <div class="col-2 text-right">จำนวน</div>
                        <div class="col-4 text-right">รวม</div>
                    </div>

                    <div v-for="(item, index) in reportItems" :key="index" class="row q-py-sm border-bottom">
                        <div class="col-6">{{ item.name }}</div>
                        <div class="col-2 text-right">{{ item.amount }}</div>
                        <div class="col-4 text-right text-bold">฿{{ (item.amount * item.pricePerUnit)
                        }}</div>
                    </div>

                    <q-separator dashed color="black" class="q-my-lg" /> ๅ

                    <div class="row justify-between q-mt-sm">
                        <div>ยอดรวม</div>
                        <div>฿{{ subTotalReport }}</div>
                    </div>
                    <div class="row justify-between text-negative">
                        <div>ส่วนลด</div>
                        <div>- ฿{{ discountReport }}</div>
                    </div>
                    <div class="row justify-between q-mb-xs text-grey-8">
                        <span>จำนวนรายการ:</span>
                        <span class="text-bold">{{ reportItemCount }} รายการ</span>
                    </div>
                    <div class="row items-center justify-between text-h6 text-bold q-mt-md">
                        <div>สุทธิ</div>
                        <div class="text-primary">฿{{ netTotalReport }}</div>
                    </div>

                    <div class="print-only text-center q-mt-xl">
                        <div class="q-mt-xl border-top q-pt-sm">เจ้าหน้าที่รับของ</div>
                    </div>
                </q-card-section>

                <q-card-actions align="center" class="no-print q-pb-lg">
                    <q-btn unelevated color="secondary" icon="print" label="พิมพ์ใบเสร็จ" @click="printReport"
                        class="q-px-lg" />
                    <q-btn flat color="primary" label="ปิด" v-close-popup />
                </q-card-actions>
            </q-card>
        </q-dialog>


    </q-page>
    <q-dialog v-model="showSummaryReport" maximized transition-show="slide-up" transition-hide="slide-down">
        <q-card class="bg-grey-1">
            <q-toolbar class="bg-secondary text-white no-print">
                <q-toolbar-title>รายงานสรุปยอดจัดซื้อรายวัน</q-toolbar-title>
                <q-btn flat round dense icon="close" v-close-popup />
            </q-toolbar>

            <q-card-section class="row justify-center q-pa-md no-print">
                <div class="row items-center bg-white q-pa-sm rounded-borders shadow-1">
                    <span class="q-mr-sm text-bold">เลือกวันที่:</span>
                    <q-input dense outlined v-model="summaryDate" mask="date" :rules="['date']">
                        <template v-slot:append>
                            <q-icon name="event" class="cursor-pointer">
                                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                                    <q-date v-model="summaryDate">
                                        <div class="row items-center justify-end">
                                            <q-btn v-close-popup label="Close" color="primary" flat />
                                        </div>
                                    </q-date>
                                </q-popup-proxy>
                            </q-icon>
                        </template>
                    </q-input>
                </div>
            </q-card-section>

            <q-card-section class="q-pa-none">
                <div class="printable-area paper-a4 q-mx-auto bg-white q-pa-xl shadow-2">

                    <div class="text-center q-mb-lg">
                        <div class="text-h4 text-bold text-primary">DAILY PURCHASE REPORT</div>
                        <div class="text-subtitle1">รายงานสรุปการจัดซื้อประจำวัน</div>
                        <div class="text-h6 q-mt-md">วันที่: {{ summaryDate }}</div>
                        <div class="text-caption text-grey">พิมพ์เมื่อ: {{ new Date().toLocaleString('th-TH') }}</div>
                    </div>

                    <q-separator class="q-my-md" size="2px" color="black" />

                    <div class="row q-col-gutter-md q-mb-xl">
                        <div class="col-4 text-center">
                            <div class="text-grey-8">จำนวนบิลทั้งหมด</div>
                            <div class="text-h4 text-bold">{{ dailySummary.totalBills }}</div>
                            <div>รายการ</div>
                        </div>
                        <div class="col-4 text-center border-left border-right">
                            <div class="text-grey-8">ส่วนลดรวม</div>
                            <div class="text-h4 text-bold text-warning">฿{{ dailySummary.totalDiscount.toLocaleString()
                            }}</div>
                        </div>
                        <div class="col-4 text-center">
                            <div class="text-grey-8">ยอดจ่ายจริงสุทธิ</div>
                            <div class="text-h4 text-bold text-positive">฿{{ dailySummary.netTotal.toLocaleString() }}
                            </div>
                        </div>
                    </div>

                    <div class="text-h6 text-bold q-mb-sm">รายการบิลที่สำเร็จ (Success Order)</div>
                    <table class="report-table full-width">
                        <thead>
                            <tr>
                                <th class="text-left">เวลา</th>
                                <th class="text-left">เลขที่บิล</th>
                                <th class="text-left">ร้านค้า</th>
                                <th class="text-left">ผู้ทำรายการ</th>
                                <th class="text-right">ยอดเงิน</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="filteredDailyOrders.length === 0">
                                <td colspan="5" class="text-center text-grey q-pa-md">-- ไม่มีรายการสั่งซื้อในวันนี้ --
                                </td>
                            </tr>
                            <tr v-for="order in filteredDailyOrders" :key="order.id">
                                <td>{{ formatTimeOnly(order.date) }}</td>
                                <td>#{{ order.id }}</td>
                                <td>{{ order.shopName }}</td>
                                <td>{{ order.buyerName }}</td>
                                <td class="text-right text-bold">฿{{ order.netTotal.toLocaleString() }}</td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colspan="4" class="text-right text-bold">รวมสุทธิ</td>
                                <td class="text-right text-bold text-h6">฿{{ dailySummary.netTotal.toLocaleString() }}
                                </td>
                            </tr>
                        </tfoot>
                    </table>

                    <div class="row q-mt-xl" style="padding-top: 50px;">
                        <div class="col-6 text-center">
                            <div class="signature-line"></div>
                            <div class="q-mt-sm">ผู้จัดทำรายงาน</div>
                        </div>
                        <div class="col-6 text-center">
                            <div class="signature-line"></div>
                            <div class="q-mt-sm">ผู้อนุมัติ/ตรวจสอบ</div>
                        </div>
                    </div>

                </div>
            </q-card-section>

            <q-page-sticky position="bottom-right" :offset="[18, 18]" class="no-print">
                <q-btn fab icon="print" color="primary" @click="printReport" label="สั่งพิมพ์" />
            </q-page-sticky>
        </q-card>
    </q-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useQuasar } from 'quasar';
import { useStockStore } from 'src/stores/stockStore';
import { useBuyinInStore } from 'src/stores/buyingIngrediantStore';
import { useAuthStore } from 'src/stores/authStore';
import type { QTableProps } from 'quasar';
import type { BuyItem, Stock, BuyIngrediantHistory } from 'src/Models';

const $q = useQuasar();
const stockStore = useStockStore();
const buyStore = useBuyinInStore();
const authStore = useAuthStore();

// --- States ---
const pagination = ref<QTableProps['pagination']>({
    page: 1,
    rowsPerPage: 0
});
const filter = ref('');
const shopName = ref('');
const shopPhone = ref('');
const location = ref('');
const orderStatus = ref<'กำลังจัดส่ง' | 'สำเร็จ' | 'ยกเลิก'>('สำเร็จ');
const discount = ref(0);
const buyItems = ref<BuyItem[]>([]);
const showSummaryReport = ref(false);

// Report States
const showReport = ref(false);
const reportId = ref(0);
const reportDate = ref('');
const reportShop = ref('');
const reportTel = ref('');
const reportLocation = ref('');
const reportItems = ref<BuyItem[]>([]);
const subTotalReport = ref(0);
const discountReport = ref(0);
const netTotalReport = ref(0);
const reportItemCount = ref(0);

// --- Computed ---
const checkStocks = computed(() => stockStore.formattedStocks);
const currentUser = computed(() => authStore.user?.name || 'Admin');
const subTotal = computed(() => buyItems.value.reduce((sum, item) => sum + (item.amount * item.pricePerUnit), 0));
const netTotal = computed(() => Math.max(0, subTotal.value - discount.value));
const totalItems = computed(() => buyItems.value.length);
const filteredDailyOrders = computed(() => {
    return buyStore.buyIngrediantHistory.filter(order => {
        const isSuccess = order.status === 'สำเร็จ';

        const orderDate = new Date(order.date);
        const selected = new Date(summaryDate.value);

        const isSameDay = orderDate.getDate() === selected.getDate() &&
            orderDate.getMonth() === selected.getMonth() &&
            orderDate.getFullYear() === selected.getFullYear();

        return isSuccess && isSameDay;
    });
});

const dailySummary = computed(() => {
    const orders = filteredDailyOrders.value;
    return {
        totalBills: orders.length,
        totalPrice: orders.reduce((sum, o) => sum + o.totalPrice, 0),
        totalDiscount: orders.reduce((sum, o) => sum + o.discount, 0),
        netTotal: orders.reduce((sum, o) => sum + o.netTotal, 0)
    };
});
// --- Actions ---
const onAddToList = (_evt: Event, row: Stock) => {
    const existing = buyItems.value.find(i => i.name === row.name);
    if (existing) {
        existing.amount++;
    } else {
        buyItems.value.push({
            name: row.name,
            amount: 1,
            pricePerUnit: 0,
            total: 0 // เริ่มต้นเป็น 0
        });
    }
};

const getUnit = (name: string) => {
    const item = stockStore.Stocks.find(s => s.name === name);
    return item ? item.unit : '';
};

const removeItem = (index: number) => { buyItems.value.splice(index, 1); };

const handleConfirm = () => {
    if (buyItems.value.length === 0) return;
    if (!shopName.value) {
        $q.notify({ color: 'negative', message: 'กรุณากรอกชื่อร้านค้า', icon: 'error' });
        return;
    }
    const itemsToSave = buyItems.value.map(item => ({
        ...item,
        total: item.amount * item.pricePerUnit
    }));

    const newOrder: BuyIngrediantHistory = {
        id: buyStore.nextBillId,
        date: new Date().toISOString(),
        shopName: shopName.value,
        shopPhone: shopPhone.value,
        location: location.value,
        buyerName: currentUser.value,
        status: orderStatus.value,
        items: itemsToSave,
        totalPrice: subTotal.value,
        discount: discount.value,
        netTotal: netTotal.value
    };

    buyStore.confirmPurchase(newOrder);
    reportId.value = newOrder.id;
    reportDate.value = newOrder.date;
    reportShop.value = newOrder.shopName;
    reportTel.value = newOrder.shopPhone;
    reportLocation.value = newOrder.location;
    reportItems.value = [...itemsToSave];
    reportItemCount.value = itemsToSave.length;
    subTotalReport.value = newOrder.totalPrice;
    discountReport.value = newOrder.discount;
    netTotalReport.value = newOrder.netTotal;

    showReport.value = true;

    $q.notify({ type: 'positive', message: 'บันทึกการจัดซื้อสำเร็จ' });

    // 5. ล้างฟอร์ม
    clearForm();
};

const clearForm = () => {
    buyItems.value = [];
    shopName.value = '';
    shopPhone.value = '';
    location.value = '';
    discount.value = 0;
    orderStatus.value = 'สำเร็จ';
};

const setupReportData = (order: BuyIngrediantHistory) => {
    reportId.value = order.id;
    reportDate.value = order.date;
    reportShop.value = order.shopName;
    reportTel.value = order.shopPhone;
    reportLocation.value = order.location;
    reportItems.value = [...order.items];
    reportItemCount.value = order.items.length;
    subTotalReport.value = order.totalPrice;
    discountReport.value = order.discount;
    netTotalReport.value = order.netTotal;
}

const rePrintOrder = (row: BuyIngrediantHistory) => {
    setupReportData(row);
    showReport.value = true;
};

const formatDateTh = (isoDateString: string) => {
    if (!isoDateString) return '-';
    const date = new Date(isoDateString);
    // แปลงเป็นไทย: 17/1/2567 10:30:00
    return date.toLocaleString('th-TH', {
        year: 'numeric', month: 'numeric', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
};

// ฟังก์ชันดึงเฉพาะเวลา (ใช้ในตารางรายงาน)
const formatTimeOnly = (isoDateString: string) => {
    if (!isoDateString) return '-';
    const date = new Date(isoDateString);
    return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
};

const summaryDate = ref(new Date().toLocaleDateString('en-CA').replace(/-/g, '/'));

const receiveOrder = (row: BuyIngrediantHistory) => {
    $q.dialog({
        title: 'ยืนยันการรับสินค้า',
        message: `ได้รับสินค้าจากร้าน "${row.shopName}" ครบถ้วนแล้วใช่หรือไม่? \n(ระบบจะเพิ่มสินค้าเข้าสต็อก)`,
        cancel: true,
        persistent: true
    }).onOk(() => {
        buyStore.confirmReceive(row.id);
        $q.notify({ type: 'positive', message: 'รับสินค้าเรียบร้อย สต็อกถูกอัปเดตแล้ว' });
    });
};

// ฟังก์ชันยกเลิก (สำเร็จ/กำลังจัดส่ง -> ยกเลิก) พร้อมใส่เหตุผล
const cancelOrder = (row: BuyIngrediantHistory) => {
    $q.dialog({
        title: 'ระบุเหตุผลการยกเลิก',
        message: 'กรุณาระบุสาเหตุที่ต้องการยกเลิกบิลนี้:',
        prompt: {
            model: '',
            type: 'text',
            isValid: val => val.length > 2,
        },
        cancel: true,
        persistent: true,
        ok: { label: 'ยืนยันการยกเลิก', color: 'negative' }
    }).onOk((data) => {
        buyStore.cancelPurchase(row.id, data);
        $q.notify({ type: 'warning', message: 'ยกเลิกบิลเรียบร้อยแล้ว' });
    });
};

const printReport = () => { window.print(); };

const stockColumns: QTableProps['columns'] = [
    { name: 'id', label: 'Id', field: 'id', align: 'left', sortable: true },
    { name: 'name', label: 'ชื่อวัตถุดิบ', field: 'name', align: 'center', sortable: true },
    { name: 'qty', label: 'คงเหลือปัจจุบัน', field: 'qty', align: 'right', format: (val: number) => val.toFixed(2), sortable: true }
];
const historyColumns: QTableProps['columns'] = [
    { name: 'id', label: 'ID', field: 'id', align: 'left', sortable: true },
    { name: 'date', label: 'วันที่ซื้อ', field: 'date', align: 'left', format: formatDateTh, sortable: true },
    { name: 'shopName', label: 'ร้านค้า', field: 'shopName', align: 'left' },
    { name: 'netTotal', label: 'ยอดสุทธิ', field: 'netTotal', align: 'right', format: (val: number) => `฿${val.toLocaleString()}` },
    { name: 'status', label: 'สถานะ', field: 'status', align: 'center' },
    { name: 'operation', label: 'จัดการ', field: 'operation', align: 'center' }
];
</script>

<style scoped>
.border-bottom {
    border-bottom: 1px solid #eee;
}

.border-bottom-thick {
    border-bottom: 2px solid #000;
}

.border-top {
    border-top: 1px solid #000;
}

.border-primary {
    border: 1px solid var(--q-primary);
}

.paper-a4 {
    max-width: 210mm;
    min-height: 297mm;
    margin: 0 auto;
}

/* ตารางรายงานแบบ Simple HTML Table */
.report-table {
    border-collapse: collapse;
    width: 100%;
}

.report-table th,
.report-table td {
    border: 1px solid #ddd;
    padding: 8px;
}

.report-table th {
    background-color: #f2f2f2;
    font-weight: bold;
}

.report-table tfoot td {
    background-color: #e6e6e6;
    border-top: 2px solid #000;
}

/* เส้นลายเซ็น */
.signature-line {
    border-bottom: 1px solid #000;
    width: 60%;
    margin: 0 auto;
    height: 30px;
}

.border-left {
    border-left: 1px solid #ddd;
}

.border-right {
    border-right: 1px solid #ddd;
}

/* จัดการตอนสั่ง Print */


@media print {
    .no-print {
        display: none !important;
    }

    .q-dialog__inner>div {
        box-shadow: none !important;
        background: white !important;
    }

    .paper-a4 {
        box-shadow: none !important;
        margin: 0 !important;
        width: 100% !important;
        max-width: none !important;
    }

    /* ซ่อน Scrollbar */
    ::-webkit-scrollbar {
        display: none;
    }
}
</style>