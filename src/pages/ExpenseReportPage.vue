<template>
  <q-page padding class="bg-page">
    <q-card flat class="page-header q-mb-lg shadow-2">

      <div class="row items-center q-mb-md">
        <q-icon name="analytics" size="md" class="q-mr-sm" style="color:#6f4e37" />

        <div class="page-title">
          รายงานสรุปรายจ่าย</div>
        <q-space />
        <q-btn unelevated rounded icon="add" label="เพิ่มรายการรายจ่าย" @click="showDialog = true"
          class="btn-primary" />
      </div>

      <q-separator class="q-mb-lg" />

      <div class="row q-col-gutter-md">

        <div class="col-12 col-md-5">
          <q-card flat class="summary-card text-white overflow-hidden">
            <q-card-section>
              <div class="text-subtitle2 opacity-70">
                รายจ่ายรวมทั้งหมด (ตามการกรอง)
              </div>
              <div class="text-h4 text-bold">
                {{ filteredTotal.toLocaleString() }} ฿
              </div>
            </q-card-section>

            <q-icon name="payments" size="96px" class="absolute-right q-mr-n-lg q-mt-n-sm" style="opacity:0.2" />
          </q-card>
        </div>

        <div class="col-12 col-md-7">
          <q-card flat class="row items-center q-pa-md filter-card">

            <div class="row items-center q-gutter-md full-width">

              <q-select filled dense v-model="dateFilterMode" :options="filterOptions" label="ช่วงเวลาการแสดงผล"
                emit-value map-options class="brown-select" style="min-width:200px" />


              <q-btn v-if="dateFilterMode === 'custom'" icon="calendar_month" outline label="เลือกช่วงวันที่"
                color="brown-7">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="customDateRange" range color="brown-7">
                    <div class="row justify-end q-gutter-sm">
                      <q-btn flat label="ล้าง" color="grey" v-close-popup @click="customDateRange = null" />
                      <q-btn flat label="ตกลง" color="brown-7" v-close-popup />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-btn>

              <div v-if="dateFilterMode === 'custom' && customDateRange" class="text-caption text-grey-7">
                {{ typeof customDateRange === 'string'
                  ? customDateRange
                  : `${customDateRange.from} - ${customDateRange.to}` }}
              </div>

            </div>
          </q-card>
        </div>

      </div>
    </q-card>


    <q-card flat class="table-card shadow-2 overflow-hidden">
      <q-table :rows="combinedExpenses" :columns="columns" row-key="id" flat :pagination="{ rowsPerPage: 10 }"
        binary-state-sort>
        <template v-slot:header="props">
          <q-tr :props="props" class="table-header">
            <q-th v-for="col in props.cols" :key="col.name" :props="props">
              {{ col.label }}
            </q-th>
          </q-tr>
        </template>

        <template v-slot:body-cell-amount="props">
          <q-td :props="props" class="text-weight-bold text-red-8">
            - {{ props.value.toLocaleString() }} ฿
          </q-td>
        </template>

        <template v-slot:body-cell-category="props">
          <q-td :props="props">
            <q-badge :color="getCategoryColor(props.value)" class="q-px-md q-py-xs text-weight-bold" rounded>
              {{ props.value }}
            </q-badge>
          </q-td>
        </template>

        <template v-slot:no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm q-pa-xl text-grey-6">
            <q-icon size="2em" name="sentiment_dissatisfied" />
            <span>{{ message }} ไม่พบรายการรายจ่ายในช่วงเวลานี้</span>
          </div>
        </template>

        <template v-slot:body-cell-bill="props">
          <q-td :props="props" align="center">
            <q-btn flat round icon="visibility" size="sm" class="btn-primary"
              @click="viewOrderDetails(props.row.id, props.row.category)">
              <q-tooltip>ดูรายละเอียดบิล/หลักฐาน</q-tooltip>
            </q-btn>
          </q-td>
        </template>


      </q-table>
    </q-card>

    <q-dialog v-model="showDialog" transition-show="rotate" transition-hide="rotate">
      <q-card style="min-width: 400px; border-radius: 15px;">
        <q-card-section class="dialog-header row items-center q-pb-md">
          <div class="text-h6">บันทึกรายจ่ายใหม่</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="q-pa-lg q-gutter-y-md">
          <q-input outlined v-model="formData.date" label="วันที่บันทึก" mask="##/##/####" color="brown-7">
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer" color="brown-7">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="formData.date" mask="DD/MM/YYYY" color="brown-7">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="ตกลง" color="brown-7" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <q-select outlined v-model="formData.category" :options="['ค่าน้ำ', 'ค่าไฟ', 'ค่าเช่า', 'อื่นๆ']"
            label="หมวดหมู่รายจ่าย" color="brown-7" />

          <q-file outlined v-model="imageFile" label="แนบหลักฐาน / ใบเสร็จ" accept=".jpg, image/*" color="brown-7"
            @update:model-value="handleImageUpload">
            <template v-slot:prepend>
              <q-icon name="attach_file" />
            </template>
          </q-file>

          <div v-if="imagePreview" class="q-mt-md text-center">
            <q-img :src="imagePreview" style="max-width: 200px; border-radius: 8px;" />
            <q-btn flat color="red" icon="delete" label="ลบรูป" @click="clearImage" size="sm" />
          </div>

          <q-input outlined v-model="formData.description" label="รายละเอียด / หมายเหตุ" color="brown-7" />
          <q-input outlined v-model.number="formData.amount" type="number" label="จำนวนเงินสุทธิ" suffix="฿"
            color="brown-7" class="text-h6" />
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat label="ยกเลิก" color="grey-7" v-close-popup />
          <q-btn unelevated label="ยืนยันบันทึก" color="brown-7" @click="addExpense" class="q-px-lg" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- dialog bill stock -->

    <q-dialog v-model="showBillDialog">
      <q-card style="width: 480px; border-radius: 15px;">
        <q-card-section class="bg-brown-8 text-white row items-center no-print">
          <div class="text-h6 text-bold">รายละเอียดการจัดซื้อ</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section v-if="selectedOrder" class="q-pa-xl printable-area">
          <div class="text-center">
            <div class="text-h4 text-bold">ใบเสร็จรับเงิน</div>
            <div class="text-subtitle2">Ref: #{{ selectedOrder.id }}</div>
            <div class="text-caption text-grey-7 q-mt-sm">
              วันที่: {{ formatDateTh(selectedOrder.date) }} <br>
              ร้านค้า: {{ selectedOrder.shopName }} ({{ selectedOrder.shopPhone || '-' }})<br>
              ผู้ทำรายการ: {{ selectedOrder.buyerName }}
            </div>
          </div>

          <q-separator dashed color="black" class="q-my-lg" />

          <div v-for="(item, index) in selectedOrder.items" :key="index" class="row q-py-sm border-bottom">
            <div class="col-6">{{ item.name }}</div>
            <div class="col-2 text-right">x{{ item.amount }}</div>
            <div class="col-4 text-right text-bold">
              ฿{{ (item.amount * item.pricePerUnit).toLocaleString() }}
            </div>
          </div>

          <q-separator dashed color="black" class="q-my-lg" />

          <div class="row justify-between text-h6 text-bold">
            <div>ยอดสุทธิ</div>
            <div class="text-primary">฿{{ selectedOrder.netTotal.toLocaleString() }}</div>
          </div>
        </q-card-section>

        <q-card-actions align="center" class="no-print q-pb-lg">
          <q-btn unelevated color="brown-7" icon="print" label="พิมพ์ใบเสร็จ" @click="printReport" />
          <q-btn flat color="primary" label="ปิด" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- dialog bill salary -->

    <q-dialog v-model="showSalaryBillDialog">
      <q-card class="q-pa-lg printable-area" style="width: 420px; border-radius: 16px;">

        <div class="text-center q-mb-md">
          <q-avatar size="56px" class="q-mb-sm" text-color="brown-9">
            <q-icon name="coffee" size="50px" />
          </q-avatar>
          <div class="text-h6 text-weight-bold">D-Coffee</div>
          <div class="text-caption text-grey-8">ใบจ่ายเงินเดือนพนักงาน</div>
          <div class="text-caption text-grey-8" v-if="selectedSalary">
            เลขที่บิล: {{ selectedSalary.id }} | วันที่ {{ selectedSalary.paydate }}
          </div>
        </div>

        <q-separator dashed color="black" class="q-my-md" />

        <q-card-section v-if="selectedSalary" class="q-pt-none">
          <div class="row q-col-gutter-md q-mb-md text-left">
            <div class="col-6">
              <div class="text-caption text-grey-7">ชื่อพนักงาน</div>
              <div class="text-subtitle1 text-weight-bold">{{ selectedSalary.name }}</div>
            </div>
            <div class="col-6">
              <div class="text-caption text-grey-7">ตำแหน่ง</div>
              <div class="text-subtitle1 text-weight-bold">{{ selectedSalary.role }}</div>
            </div>
          </div>

          <q-list bordered class="rounded-borders q-mt-md">
            <q-item>
              <q-item-section>ค่าแรง</q-item-section>
              <q-item-section side class="text-black">
                ฿ {{ selectedSalary.baseSalary.toLocaleString() }}
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>OT ({{ selectedSalary.otHours }} ชม.)</q-item-section>
              <q-item-section side class="text-black">
                ฿ {{ selectedSalary.otAmount.toLocaleString() }}
              </q-item-section>
            </q-item>
            <q-separator />
            <q-item class="bg-brown-1">
              <q-item-section class="text-weight-bold">ยอดสุทธิที่ได้รับ</q-item-section>
              <q-item-section side class="text-h5 text-brown text-weight-bold">
                ฿ {{ selectedSalary.paidAmount.toLocaleString() }}
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>

        <q-card-actions align="center" class="no-print q-mt-md">
          <q-btn unelevated rounded color="brown-7" icon="print" label="พิมพ์บิล" @click="printReport" />
          <q-btn flat label="ปิด" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- dialog image -->

    <q-dialog v-model="showImageDialog">
      <q-card style="width: 500px; max-width: 90vw;">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">หลักฐานรายจ่าย</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="text-center">
          <q-img :src="selectedImageUrl" class="rounded-borders" spinner-color="brown-7" />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="ปิด" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useBuyinInStore } from 'src/stores/buyingIngrediantStore';
import { useQuasar, type QTableColumn } from 'quasar';
import { date } from 'quasar';
import type { BuyIngrediantHistory } from 'src/Models';
import { type SalaryRow, useSalaryStore } from 'src/stores/salaryStore';
const $q = useQuasar();

// dialog bill image
const showImageDialog = ref(false);
const selectedImageUrl = ref('');
// image funtion
const imageFile = ref<File | null>(null);
const imagePreview = ref<string | null>(null);

const showDialog = ref(false);

const buyInStore = useBuyinInStore();

const columns: QTableColumn[] = [
  { name: 'date', label: 'วันเดือนปี', field: 'date', align: 'left', sortable: true },
  { name: 'description', label: 'รายละเอียด', field: 'description', align: 'left' },
  { name: 'amount', label: 'ยอดรายจ่าย', field: 'amount', align: 'right', sortable: true },
  { name: 'category', label: 'หมวดหมู่', field: 'category', align: 'center', sortable: true },
  { name: 'bill', label: 'บิล', field: 'bill', align: 'center' },
];

// image funtoin

const handleImageUpload = (file: File) => {
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }
};

const clearImage = () => {
  imageFile.value = null;
  imagePreview.value = null;
};

// ----dialog----
const formData = ref({
  date: new Date().toLocaleDateString('th-TH'), // วันที่ปัจจุบัน
  category: 'ค่าน้ำ',
  description: '',
  amount: 0
});

const addExpense = () => {
  if (formData.value.amount <= 0 || !formData.value.description) {
    $q.notify({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน', color: 'negative', position: 'top' });
    return;
  }
  if (!imagePreview.value && !imageFile.value) {
    $q.notify({ message: 'กรุณาแนบหลักฐาน', color: 'negative', position: 'top' });
    return;
  }

  const newItem = {
    id: Date.now(),
    date: formData.value.date,
    category: formData.value.category,
    description: formData.value.description,
    amount: formData.value.amount,
    image: imagePreview.value ?? ''
  };
  buyInStore.addOtherExpense(newItem);

  showDialog.value = false;
  resetForm();
  clearImage();
};

const resetForm = () => {
  formData.value = {
    date: new Date().toLocaleDateString('th-TH'),
    category: 'ค่าน้ำ',
    description: '',
    amount: 0
  };
};

// ----end dialog----

// ------filter------
const dateFilterMode = ref('all');
const customDateRange = ref<{ from: string; to: string } | string | null>(null);

const filterOptions = [
  { label: 'แสดงทั้งหมด', value: 'all' },
  { label: 'วันนี้', value: 'today' },
  { label: 'เดือนนี้', value: 'month' },
  { label: 'กำหนดเอง', value: 'custom' }
];

const parseThaiDate = (dateStr: string): Date => {

  if (!dateStr || dateStr.includes('สิ้นเดือน')) return new Date();
  const parts = dateStr.split('/').map(Number);
  const [d = 1, m = 1, y = 2024] = parts;
  if (parts.length < 3) return new Date();

  return new Date(y, m - 1, d);
};
// ------end filter------
const combinedExpenses = computed(() => {
  const allData = [
    ...salaryStore.salaries
      .filter(s => s.paid)
      .map(s => ({
        id: `salary-${s.id}`,
        date: s.paydate || date.formatDate(new Date(), 'DD/MM/YYYY'),
        description: `จ่ายเงินเดือนให้คุณ ${s.name}`,
        amount: s.paidAmount,
        category: 'เงินเดือน',
      })),

    ...buyInStore.buyIngrediantHistory
      .filter(order => order.status === 'สำเร็จ')
      .map(order => ({
        id: `buy-${order.id}`,
        date: date.formatDate(order.date, 'DD/MM/YYYY'),
        description: order.shopName,
        amount: order.netTotal,
        category: 'วัตถุดิบ',
      })),
    ...buyInStore.otherExpenses.map(item => ({
      id: `other-${item.id}`,
      date: item.date || date.formatDate(new Date(), 'DD/MM/YYYY'),
      description: item.description,
      amount: item.amount,
      category: item.category,
    }))
  ];
  const now = new Date();

  return allData.filter(item => {
    const itemDate = parseThaiDate(item.date);

    if (dateFilterMode.value === 'today') {
      return date.isSameDate(itemDate, now, 'day');
    }
    else if (dateFilterMode.value === 'month') {
      return date.isSameDate(itemDate, now, 'month');
    }
    else if (dateFilterMode.value === 'custom' && customDateRange.value) {
      if (typeof customDateRange.value === 'string') {
        return date.isSameDate(itemDate, parseThaiDate(customDateRange.value), 'day');
      }
      const from = parseThaiDate(customDateRange.value.from);
      const to = parseThaiDate(customDateRange.value.to);
      return itemDate >= from && itemDate <= to;
    }

    return true;
  });
});

const filteredTotal = computed(() => {
  return combinedExpenses.value.reduce((sum, item) => sum + item.amount, 0);
});

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'เงินเดือน': return 'teal-7';
    case 'วัตถุดิบ': return 'orange-10';
    case 'ค่าไฟ': return 'blue-8';
    case 'ค่าน้ำ': return 'cyan-8';
    default: return 'blue-grey-6';
  }
};

// dialog bill stock
const showBillDialog = ref(false);
const selectedOrder = ref<BuyIngrediantHistory | null>(null);
// dilog bill salary
const salaryStore = useSalaryStore();
const showSalaryBillDialog = ref(false);
const selectedSalary = ref<SalaryRow | null>(null);

const viewOrderDetails = (combinedId: string | number, category: string) => {
  const idStr = String(combinedId);

  if (category === 'วัตถุดิบ') {
    const orderId = Number(idStr.replace('buy-', ''));
    const found = buyInStore.buyIngrediantHistory.find(h => h.id === orderId);
    if (found) {
      selectedOrder.value = found;
      showBillDialog.value = true; // เปิด Dialog บิลวัตถุดิบ
    }
  }
  else if (category === 'เงินเดือน') {
    const userId = Number(idStr.replace('salary-', ''));
    const found = salaryStore.salaries.find(s => s.id === userId);
    if (found) {
      selectedSalary.value = found;
      showSalaryBillDialog.value = true; // เปิด Dialog บิลเงินเดือน
    }
  }
  else {
    // สำหรับหมวด ค่าน้ำ ค่าไฟ อื่นๆ
    const otherId = Number(idStr.replace('other-', ''));
    const found = buyInStore.otherExpenses.find(item => item.id === otherId);
    if (found && found.image) {
      selectedImageUrl.value = found.image;
      showImageDialog.value = true;
    } else {
      // แจ้งเตือนกรณีไม่มีรูป
      $q.notify({ message: 'ไม่มีหลักฐานรูปภาพประกอบ', color: 'negative' });
    }
  }
};

const formatDateTh = (d: string) => {
  if (!d) return '-';
  return new Date(d).toLocaleString('th-TH');
};

const printReport = () => window.print();

</script>

<style scoped>
.bg-page {
  background-color: #e2cfac;
}


.page-header {
  background: #f8f1e7;
  border-radius: 16px;
  padding: 16px 20px;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #4e342e;
}

.page-description {
  font-size: 14px;
  color: #7b5e57;
}


.btn-primary {
  background-color: #6f4e37;
  color: white;
}

.btn-primary:hover {
  background-color: #5d3f2d;
}


.summary-card {
  background-color: #6f4e37;
  border-radius: 16px;
  min-height: 100px;
}

.summary-card .text-subtitle2 {
  color: rgba(255, 255, 255, 0.75);
}


.filter-card {
  background-color: #fffaf3;
  border-radius: 16px;
  min-height: 100px;
}


.table-card {
  margin-top: 16px;
  border-radius: 16px;
  background: #fffaf3;
}

.table-header {
  background-color: #6f4e37;
}

.table-header th {
  color: white;
  font-weight: 600;
}

:deep(.q-table__container) {
  background-color: transparent;
}

:deep(.q-table th) {
  font-size: 0.95rem;
  letter-spacing: 0.4px;
}

:deep(.q-table td) {
  font-size: 0.9rem;
}


.dialog-header {
  background-color: #6f4e37;
  color: white;
}


.border-radius-lg {
  border-radius: 16px;
}

.opacity-70 {
  opacity: 0.7;
}

.border-bottom {
  border-bottom: 1px solid #eee;
}


@media print {
  body * {
    visibility: hidden;
  }

  .q-dialog__inner,
  .printable-area,
  .printable-area * {
    visibility: visible;
  }

  .q-dialog__inner {
    position: absolute;
    inset: 0;
    width: 100%;
    padding: 0 !important;
  }

  .q-card {
    box-shadow: none !important;
    border: none !important;
  }

  .no-print {
    display: none !important;
  }

  .printable-area {
    background-color: white !important;
    color: black !important;
    padding: 10mm !important;
    width: 100% !important;
  }

  .q-separator--dashed {
    border-bottom: 1px dashed black !important;
    opacity: 1 !important;
  }
}

.brown-select :deep(.q-field__control) {
  background-color: #6f4e37;
  color: #6f4e37;

  border-radius: 12px;
}

.brown-select :deep(.q-field__native),
.brown-select :deep(.q-field__label) {
  color: white;
}

.brown-select :deep(.q-select__dropdown-icon) {
  color: white;
}

.brown-select :deep(.q-field__control:hover) {
  background-color: #5d3f2d;
}

.brown-select :deep(.q-field--filled .q-field__control::before),
.brown-select :deep(.q-field--filled .q-field__control::after) {
  display: none;
}

.brown-select :deep(.q-menu) {
  background-color: #fffaf3;
  border-radius: 12px;
}

.brown-select :deep(.q-item) {
  color: #4e342e;
}

.brown-select :deep(.q-item:hover),
.brown-select :deep(.q-item--active) {
  background-color: #e2cfac;
}

.brown-select-menu .q-item--active,
.brown-select-menu .q-item.q-router-link--active,
.brown-select-menu .q-item:focus,
.brown-select-menu .q-item:active {
  background-color: #4e342e !important;
  color: white !important;
}

.brown-select-menu .q-item {
  color: white;
}

.brown-select-menu .q-item:hover {
  background-color: #5d3f2d;
}
</style>
