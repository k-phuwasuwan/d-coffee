<template>
    <q-page padding>
        <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
                <q-input class="searchBar q-mb-md" rounded outlined v-model="filter" dense debounce="300"
                    placeholder="ค้นหาชื่อวัตถุดิบ" clearable @clear="filter = ''">
                    <template #prepend><q-icon name="search" /></template>
                </q-input>

                <div class="row q-col-gutter-md items-center q-mb-md">
                    <div class="col-12 col-md-auto">
                        <q-icon name="filter_alt" class="q-mr-sm" size="xs" />
                        <span class="text-grey-7 q-mr-sm text-caption text-weight-bold">สถานะสต็อก : </span>
                        <q-btn-toggle v-model="stockFilter" rounded unelevated toggle-color="primary" color="grey-3"
                            text-color="grey-8" :options="[
                                { label: 'ทั้งหมด', value: 'all' },
                                { label: 'ใกล้หมดสต็อก', value: 'low' },
                                { label: 'หมดสต็อก', value: 'out' },
                            ]" size="sm" />
                    </div>

                    <div class="col-12 col-md-auto">
                        <span class="text-grey-7 q-mr-sm text-caption text-weight-bold">สถานะวันหมดอายุ : </span>
                        <q-btn-toggle v-model="expiryFilter" rounded unelevated toggle-color="primary" color="grey-3"
                            text-color="grey-8" :options="[
                                { label: 'ทั้งหมด', value: 'all' },
                                { label: 'ใกล้หมดอายุ', value: 'soon' },
                                { label: 'หมดอายุ', value: 'expired' },
                            ]" size="sm" />
                    </div>

                    <div class="col text-right">
                        <q-btn v-if="filter || stockFilter !== 'all' || expiryFilter !== 'all'" flat dense
                            color="negative" icon="restart_alt" label="ล้างตัวกรอง" @click="resetFilters" size="sm" />
                    </div>
                </div>

                <q-table title="โปรดเลือกวัตถุดิบที่จะสั่งซื้อ" :rows="filteredStocks" :columns="stockColumns"
                    row-key="id" @row-click="onAddToList" class="cursor-pointer shadow-2 sticky-header-table"
                    v-model:pagination="pagination" :rows-per-page-options="[0]"
                    table-header-class="bg-primary text-white">

                    <template v-slot:body-cell-qty="props">
                        <q-td :props="props" class="text-right">
                            <q-badge v-if="props.row.qty <= 0" color="negative" outline>Out of Stock</q-badge>
                            <div v-else>
                                <span class="text-bold text-subtitle1"
                                    :class="{ 'text-orange': isLowStock(props.row) }">
                                    {{ props.row.qty.toLocaleString() }}
                                </span>
                                <small class="q-ml-xs text-grey-7">{{ props.row.unit }}</small>
                            </div>
                        </q-td>
                    </template>

                    <template v-slot:body-cell-status="props">
                        <q-td :props="props">
                            <div class="row justify-end q-gutter-xs">
                                <q-icon v-if="props.row.qty <= 0" name="production_quantity_limits" color="negative"
                                    size="sm">
                                    <q-tooltip>สินค้าหมด</q-tooltip>
                                </q-icon>

                                <q-icon v-else-if="isLowStock(props.row)" name="warning" color="orange" size="sm">
                                    <q-tooltip>ของเหลือน้อย ({{ ((props.row.qty / props.row.total) * 100).toFixed(0)
                                    }}%)</q-tooltip>
                                </q-icon>

                                <q-icon v-if="isExpired(props.row.exp)" name="event_busy" color="red" size="sm">
                                    <q-tooltip>หมดอายุแล้ว</q-tooltip>
                                </q-icon>

                                <q-icon v-else-if="isNearExpiry(props.row.exp)" name="update" color="warning" size="sm">
                                    <q-tooltip>ใกล้หมดอายุ</q-tooltip>
                                </q-icon>

                                <q-icon
                                    v-if="!isLowStock(props.row) && props.row.qty > 0 && !isExpired(props.row.exp) && !isNearExpiry(props.row.exp)"
                                    name="check_circle" color="positive" size="sm">
                                    <q-tooltip>ปกติ</q-tooltip>
                                </q-icon>
                            </div>
                        </q-td>
                    </template>
                </q-table>
            </div>

            <div class="col-12 col-md-6">
                <q-card class="shadow-2 border-primary full-height-card">
                    <q-card-section class="bg-primary text-white row items-center">
                        <div class="text-h6">ใบเสร็จจัดซื้อวัตถุดิบ</div>
                        <q-space />
                        <q-select v-model="orderStatus" :options="['กำลังจัดส่ง', 'สำเร็จ']" dark dense outlined
                            label="สถานะ" style="width: 150px" />
                    </q-card-section>

                    <q-card-section class="q-gutter-sm">
                        <div class="row q-col-gutter-sm">
                            <q-input v-model="shopName" label="ชื่อร้านค้า *" outlined dense class="col-6"
                                :rules="[val => !!val || 'จำเป็น']" />
                            <q-input v-model="shopPhone" label="เบอร์โทร *" outlined dense class="col-6" :rules="[val => !!val || 'จำเป็นต้องกรอก',
                            val => /^0[0-9]{9}$/.test(val) || 'รูปแบบเบอร์โทรไม่ถูกต้อง']" mask="##########" />
                            <q-input v-model="location" label="สถานที่ซื้อ" outlined dense class="col-12" />
                        </div>
                    </q-card-section>

                    <q-separator />

                    <q-card-section class="q-pa-none col-grow">
                        <q-scroll-area style="height: 100%; min-height: 200px;">
                            <div v-if="buyItems.length === 0" class="text-center q-pa-xl text-grey-5 column flex-center"
                                style="height: 100%">
                                <q-icon name="shopping_cart" size="lg" class="q-mb-sm" />
                                เลือกรายการจากตารางทางซ้าย
                            </div>
                            <div v-else v-for="(item, index) in buyItems" :key="index"
                                class="q-pa-md border-bottom hover-bg">
                                <div class="row items-center justify-between">
                                    <div class="text-bold text-primary">{{ item.name }}</div>
                                    <q-btn icon="close" flat round dense color="negative" @click="removeItem(index)" />
                                </div>
                                <div class="row q-col-gutter-sm q-mt-xs">
                                    <q-input v-model.number="item.amount" type="number" label="จำนวน" outlined dense
                                        class="col-4" min="1" />
                                    <q-input v-model.number="item.pricePerUnit" type="number" label="ราคา/หน่วย"
                                        outlined dense class="col-4" prefix="฿" min="0" />
                                    <div class="col-4 text-right self-center">
                                        <div class="text-caption text-grey">รวม</div>
                                        <div class="text-bold">฿{{ (item.amount * item.pricePerUnit).toLocaleString() }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </q-scroll-area>
                    </q-card-section>

                    <q-card-section class="bg-grey-2 q-pa-md">
                        <div class="row justify-between q-mb-xs">
                            <span>รวมยอดสินค้า:</span>
                            <span class="text-bold">฿{{ subTotal.toLocaleString() }}</span>
                        </div>
                        <div class="row items-center justify-between q-mb-sm">
                            <span>ส่วนลดทั้งหมด:</span>
                            <q-input v-model.number="discount" type="number" dense outlined bg-color="white"
                                style="width: 120px" prefix="฿" min="0" />
                        </div>
                        <q-separator class="q-my-sm" />
                        <div class="row justify-between text-h6 text-bold text-primary">
                            <span>ยอดรวมสุทธิ:</span>
                            <span>฿{{ netTotal.toLocaleString() }}</span>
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
            <div class="row items-center justify-between q-mb-md">
                <div class="text-h5 text-bold flex items-center">
                    <q-icon name="history" class="q-mr-sm" /> ประวัติการสั่งซื้อล่าสุด
                </div>
                <q-btn color="secondary" icon="summarize" label="รายงานสรุปยอดรายวัน"
                    @click="showSummaryReport = true" />
            </div>

            <q-table :rows="buyStore.buyIngrediantHistory" :columns="historyColumns" row-key="id" flat bordered
                :pagination="{ rowsPerPage: 5, sortBy: 'date', descending: true }"
                table-header-class="bg-primary text-white shadow-2">

                <template v-slot:body="props">
                    <q-tr :props="props">
                        <q-td v-for="col in props.cols" :key="col.name" :props="props">
                            <template v-if="col.name === 'status'">
                                <q-badge :color="props.row.status === 'สำเร็จ' ? 'positive' :
                                    (props.row.status === 'ยกเลิก' ? 'negative' : 'warning')">
                                    {{ props.row.status }}
                                </q-badge>
                            </template>

                            <template v-else-if="col.name === 'operation'">
                                <div class="row justify-center q-gutter-xs">
                                    <q-btn v-if="props.row.status === 'กำลังจัดส่ง'" flat round color="positive"
                                        icon="check_circle" @click.stop="receiveOrder(props.row)">
                                        <q-tooltip>ยืนยันรับของ</q-tooltip>
                                    </q-btn>
                                    <q-btn flat round color="primary"
                                        :icon="props.expand ? 'expand_less' : 'expand_more'"
                                        @click.stop="props.expand = !props.expand" />
                                    <q-btn v-if="props.row.status !== 'ยกเลิก'" flat round color="negative"
                                        icon="delete" @click.stop="cancelOrder(props.row)" />
                                    <q-btn flat round color="grey-7" icon="print"
                                        @click.stop="rePrintOrder(props.row)" />
                                </div>
                            </template>
                            <template v-else>{{ col.value }}</template>
                        </q-td>
                    </q-tr>

                    <q-tr v-show="props.expand" :props="props">
                        <q-td colspan="100%" class="bg-grey-1">
                            <q-card flat bordered class="q-ma-sm">
                                <q-card-section class="q-pa-sm">
                                    <div class="text-bold q-mb-xs">รายการสินค้า ({{ props.row.items.length }})</div>
                                    <div v-for="(item, idx) in props.row.items" :key="idx"
                                        class="row justify-between border-bottom q-py-xs">
                                        <span>{{ item.name }} (x{{ item.amount }})</span>
                                        <span>฿{{ item.total.toLocaleString() }}</span>
                                    </div>
                                    <div v-if="props.row.status === 'ยกเลิก'" class="text-negative q-mt-sm">
                                        * ยกเลิกเนื่องจาก: {{ props.row.cancelReason }}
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
                        <div class="text-h4 text-bold">ใบเสร็จรับเงิน</div>
                        <div class="text-subtitle2">Ref: #{{ reportId }}</div>
                        <div class="text-caption text-grey-7 q-mt-sm">
                            วันที่: {{ formatDateTh(reportDate) }} <br>
                            ร้านค้า: {{ reportShop }} ({{ reportTel }})<br>
                            ผู้ทำรายการ: {{ currentUser }}
                        </div>
                    </div>
                    <q-separator dashed color="black" class="q-my-lg" />
                    <div v-for="(item, index) in reportItems" :key="index" class="row q-py-sm border-bottom">
                        <div class="col-6">{{ item.name }}</div>
                        <div class="col-2 text-right">x{{ item.amount }}</div>
                        <div class="col-4 text-right text-bold">฿{{ (item.amount * item.pricePerUnit).toLocaleString()
                        }}</div>
                    </div>
                    <q-separator dashed color="black" class="q-my-lg" />
                    <div class="row justify-between text-h6 text-bold">
                        <div>ยอดสุทธิ</div>
                        <div class="text-primary">฿{{ netTotalReport.toLocaleString() }}</div>
                    </div>
                </q-card-section>

                <q-card-actions align="center" class="no-print q-pb-lg">
                    <q-btn unelevated color="secondary" icon="print" label="พิมพ์" @click="printReport" />
                    <q-btn flat color="primary" label="ปิด" v-close-popup />
                </q-card-actions>
            </q-card>
        </q-dialog>

        <q-dialog v-model="showSummaryReport" maximized transition-show="slide-up" transition-hide="slide-down">
            <q-card class="bg-grey-1">
                <q-toolbar class="bg-secondary text-white no-print">
                    <q-toolbar-title>รายงานสรุปยอดจัดซื้อ</q-toolbar-title>
                    <q-btn flat round dense icon="close" v-close-popup />
                </q-toolbar>
                <q-card-section class="row justify-center q-pa-md no-print">
                    <div class="bg-white q-pa-sm rounded-borders shadow-1 flex items-center">
                        <span class="q-mr-md text-bold">เลือกวันที่:</span>
                        <q-input dense outlined v-model="summaryDate" mask="date" :rules="['date']">
                            <template v-slot:append>
                                <q-icon name="event" class="cursor-pointer">
                                    <q-popup-proxy cover><q-date v-model="summaryDate" v-close-popup /></q-popup-proxy>
                                </q-icon>
                            </template>
                        </q-input>
                    </div>
                </q-card-section>
                <q-card-section class="q-pa-none">
                    <div class="printable-area paper-a4 q-mx-auto bg-white q-pa-xl shadow-2">
                        <div class="text-center q-mb-lg">
                            <div class="text-h4 text-bold text-primary">DAILY PURCHASE REPORT</div>
                            <div class="text-h6">วันที่: {{ formatDateTh(summaryDate) }}</div>
                        </div>
                        <table class="report-table full-width">
                            <thead>
                                <tr>
                                    <th>เวลา</th>
                                    <th>ร้านค้า</th>
                                    <th>ผู้ซื้อ</th>
                                    <th class="text-right">ยอดเงิน</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="order in filteredDailyOrders" :key="order.id">
                                    <td>{{ formatTimeOnly(order.date) }}</td>
                                    <td>{{ order.shopName }}</td>
                                    <td>{{ order.buyerName }}</td>
                                    <td class="text-right">฿{{ order.netTotal.toLocaleString() }}</td>
                                </tr>
                                <tr v-if="filteredDailyOrders.length === 0">
                                    <td colspan="4" class="text-center text-grey">ไม่มีรายการ</td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="3" class="text-right text-bold">รวมสุทธิ</td>
                                    <td class="text-right text-bold">฿{{ dailySummary.netTotal.toLocaleString() }}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </q-card-section>
                <q-page-sticky position="bottom-right" :offset="[18, 18]" class="no-print">
                    <q-btn fab icon="print" color="primary" @click="printReport" />
                </q-page-sticky>
            </q-card>
        </q-dialog>

    </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useQuasar, date } from 'quasar';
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
    rowsPerPage: 0 // Show all
});
const filter = ref(''); // Text Search
const stockFilter = ref('all'); // Values: 'all', 'low', 'out'
const expiryFilter = ref('all'); // Values: 'all', 'soon', 'expired'

// Order Form States
const shopName = ref('');
const shopPhone = ref('');
const location = ref('');
const orderStatus = ref<'กำลังจัดส่ง' | 'สำเร็จ' | 'ยกเลิก'>('สำเร็จ');
const discount = ref(0);
const buyItems = ref<BuyItem[]>([]);

// Report States
const showReport = ref(false);
const showSummaryReport = ref(false);
const todayStr = date.formatDate(Date.now(), 'YYYY/MM/DD');
const summaryDate = ref(todayStr);

// Report Data Holders
const reportId = ref(0);
const reportDate = ref('');
const reportShop = ref('');
const reportTel = ref('');
const reportItems = ref<BuyItem[]>([]);
const netTotalReport = ref(0);

// --- Computed ---
const currentUser = computed(() => authStore.user?.name || 'Admin');
const subTotal = computed(() => buyItems.value.reduce((sum, item) => sum + (item.amount * item.pricePerUnit), 0));
const netTotal = computed(() => Math.max(0, subTotal.value - discount.value));

// *** Logic หัวใจสำคัญที่ปรับปรุงใหม่ ***
const filteredStocks = computed(() => {
    let rows = stockStore.Stocks;

    // 1. Filter Name (ค้นหาชื่อ) - ทำงานร่วมกับ v-model="filter"
    if (filter.value) {
        const search = filter.value.toLowerCase();
        rows = rows.filter(r => r.name.toLowerCase().includes(search));
    }

    // 2. Filter Stock Status (สถานะสต็อก)
    if (stockFilter.value !== 'all') {
        rows = rows.filter(r => {
            if (stockFilter.value === 'out') return r.qty <= 0;
            if (stockFilter.value === 'low') return isLowStock(r);
            return true;
        });
    }

    // 3. Filter Expiry Status (วันหมดอายุ)
    if (expiryFilter.value !== 'all') {
        rows = rows.filter(r => {
            if (expiryFilter.value === 'soon') return isNearExpiry(r.exp);
            if (expiryFilter.value === 'expired') return isExpired(r.exp);
            return true;
        });
    }

    return rows;
});

const filteredDailyOrders = computed(() => {
    return buyStore.buyIngrediantHistory.filter(order => {
        const isSuccess = order.status === 'สำเร็จ';
        const orderDate = new Date(order.date);
        const selected = new Date(summaryDate.value);
        return isSuccess &&
            orderDate.toDateString() === selected.toDateString();
    });
});

const dailySummary = computed(() => {
    const orders = filteredDailyOrders.value;
    return {
        totalBills: orders.length,
        netTotal: orders.reduce((sum, o) => sum + o.netTotal, 0)
    };
});

// --- Helper Functions ---
function isLowStock(row: Stock) {
    return row.qty > 0 && row.qty <= (row.total * 0.3);
}
function getDiffDays(expDate: string) {
    if (!expDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expDate);
    expiry.setHours(0, 0, 0, 0);
    return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}
function isNearExpiry(expDate: string) {
    const diff = getDiffDays(expDate);
    return diff !== null && diff > 0 && diff <= 7;
}
function isExpired(expDate: string) {
    const diff = getDiffDays(expDate);
    return diff !== null && diff <= 0;
}
function resetFilters() {
    filter.value = '';
    stockFilter.value = 'all';
    expiryFilter.value = 'all';
}

// --- Action Functions ---
const onAddToList = (_evt: Event, row: Stock) => {
    const existing = buyItems.value.find(i => i.name === row.name);
    if (existing) {
        existing.amount++;
    } else {
        buyItems.value.push({ name: row.name, amount: 1, pricePerUnit: 0, total: 0 });
    }
};

const removeItem = (index: number) => {
    buyItems.value.splice(index, 1);
};

const handleConfirm = () => {
    if (buyItems.value.length === 0) return;
    if (!shopName.value) {
        $q.notify({ color: 'negative', message: 'กรุณากรอกชื่อร้านค้า' }); return;
    }

    const newOrder: BuyIngrediantHistory = {
        id: Math.floor(Math.random() * 100000), // Generate ID logic here
        date: new Date().toISOString(),
        shopName: shopName.value,
        shopPhone: shopPhone.value,
        location: location.value,
        buyerName: currentUser.value,
        status: orderStatus.value,
        items: buyItems.value.map(i => ({ ...i, total: i.amount * i.pricePerUnit })),
        totalPrice: subTotal.value,
        discount: discount.value,
        netTotal: netTotal.value
    };

    buyStore.confirmPurchase?.(newOrder); // Optional chaining call

    // Prepare Data for Report
    reportId.value = newOrder.id;
    reportDate.value = newOrder.date;
    reportShop.value = newOrder.shopName;
    reportTel.value = newOrder.shopPhone;
    reportItems.value = JSON.parse(JSON.stringify(newOrder.items));
    netTotalReport.value = newOrder.netTotal;

    showReport.value = true;

    // Clear Form
    buyItems.value = [];
    shopName.value = '';
    shopPhone.value = '';
    location.value = '';
    discount.value = 0;
    $q.notify({ type: 'positive', message: 'บันทึกสำเร็จ' });
};

// --- History Actions ---
const receiveOrder = (row: BuyIngrediantHistory) => {
    $q.dialog({ title: 'ยืนยัน', message: 'ได้รับของครบแล้ว?', cancel: true }).onOk(() => {
        buyStore.confirmReceive(row.id);
        $q.notify({ type: 'positive', message: 'อัปเดตสต็อกแล้ว' });
    });
};

const cancelOrder = (row: BuyIngrediantHistory) => {
    $q.dialog({
        title: 'ยกเลิก', message: 'ระบุเหตุผล:', prompt: { model: '', type: 'text' }, cancel: true
    }).onOk((reason) => {
        buyStore.cancelPurchase(row.id, reason);
        $q.notify({ type: 'warning', message: 'ยกเลิกแล้ว' });
    });
};

const rePrintOrder = (row: BuyIngrediantHistory) => {
    reportId.value = row.id;
    reportDate.value = row.date;
    reportShop.value = row.shopName;
    reportTel.value = row.shopPhone;
    reportItems.value = row.items;
    netTotalReport.value = row.netTotal;
    showReport.value = true;
};

// --- Formatters ---
const formatDateTh = (d: string) => d ? new Date(d).toLocaleString('th-TH') : '-';
const formatTimeOnly = (d: string) => d ? new Date(d).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : '-';
const printReport = () => window.print();

// --- Column Definitions ---
const stockColumns: QTableProps['columns'] = [
    { name: 'name', label: 'วัตถุดิบ', field: 'name', align: 'left', sortable: true },
    { name: 'qty', label: 'คงเหลือ', field: 'qty', align: 'right', sortable: true },
    { name: 'status', label: 'สถานะ', field: 'status', align: 'right' },
];

const historyColumns: QTableProps['columns'] = [
    { name: 'date', label: 'วันที่', field: 'date', align: 'left', format: formatDateTh, sortable: true },
    { name: 'shopName', label: 'ร้านค้า', field: 'shopName', align: 'left' },
    { name: 'netTotal', label: 'ยอดรวม', field: 'netTotal', align: 'right', format: (v: number) => `฿${v.toLocaleString()}` },
    { name: 'status', label: 'สถานะ', field: 'status', align: 'center' },
    { name: 'operation', label: 'จัดการ', field: 'operation', align: 'center' }
];
</script>

<style scoped>
/* Common Utility */
.border-bottom {
    border-bottom: 1px solid #eee;
}

.hover-bg:hover {
    background-color: #fafafa;
}

.full-height-card {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.col-grow {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

/* Sticky Header Table */
.sticky-header-table {
    height: 620px;
    /* Adjust as needed */
}

.sticky-header-table :deep(.q-table__top),
.sticky-header-table :deep(.q-table__bottom),
.sticky-header-table :deep(thead tr:first-child th) {
    background-color: #fff;
}

.sticky-header-table :deep(thead tr:first-child th) {
    position: sticky;
    top: 0;
    z-index: 1;
}

/* Print Styles */
.paper-a4 {
    width: 210mm;
    min-height: 297mm;
    padding: 20mm;
    margin: 0 auto;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
    background: white;
}

.report-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
}

.report-table th,
.report-table td {
    border: 1px solid #ddd;
    padding: 8px;
}

.report-table th {
    background-color: #f2f2f2;
}

.sticky-header-table :deep(.q-table__top),
.sticky-header-table :deep(.q-table__bottom),
.sticky-header-table :deep(thead tr:first-child th) {
    background-color: var(--q-primary);
    color: white;
}

.sticky-header-table :deep(thead tr:first-child th) {
    position: sticky;
    top: 0;
    opacity: 1;
    z-index: 1;
}

@media print {

    body>*:not(.q-dialog),
    .no-print {
        display: none !important;
    }

    .q-dialog__inner {
        padding: 0 !important;
    }

    .q-dialog__inner>div {
        position: absolute;
        top: 0;
        left: 0;
        width: 100% !important;
        border-radius: 0;
        box-shadow: none;
    }

    .paper-a4 {
        box-shadow: none;
        margin: 0;
        padding: 0;
        width: 100%;
    }
}
</style>