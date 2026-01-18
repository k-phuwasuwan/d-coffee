export interface Product {
  id: number;
  name: string;
  price: number;
  size?: string | undefined;
  sizes?: string[] | undefined;
  image: string;
  prices?: {
    S: number;
    M: number;
    L: number;
  };
  category?: 'Coffee' | 'Beverage' | 'Bakery' | 'Other';
  status?: 'in' | 'out';
  ingredients?: string[];
}

export interface User {
  id: number;
  avatar: string;
  name: string;
  email: string;
  password: string;
  telephone: string;
  role: string;
  salary: number;
  status: string;
}

export interface Stock {
  id: number;
  name: string;
  total: number;
  qty: number;
  used: number;
  unit: string;
  exp: string;
  checkdate: string;
}
export interface Member {
  id: number;
  phone: string;
  name: string;
  point: number;
  register: string;
}

export interface StockDisplayItem {
  id: number;
  name: string;
  qty: number;
  total: number;
  exp: string;
}

export interface StockUsageItem {
  id: number;
  name: string;
  useAmount: number;
  maxAmount: number;
}

export interface StockHistory {
  id: number;
  date: string;
  checker: string;
  items: { name: string; amount: number }[];
  totalAmount: number;
}

export interface BuyIngrediantHistory {
  id: number;
  date: string;
  shopName: string;
  shopPhone: string;
  location: string;
  buyerName: string;
  status: 'สำเร็จ' | 'กำลังจัดส่ง' | 'ยกเลิก';
  items: BuyItem[];
  totalPrice: number;
  discount: number;
  netTotal: number;
  cancelReason?: string;
}

export interface BuyItem {
  name: string;
  amount: number;
  pricePerUnit: number;
  total: number;
}

export interface ReportDisplayItem {
  name: string;
  useAmount: number;
}

export interface Attendance {
  userId: number;
  date: string;
  startTime: string;
  endTime: string;
  shiftName: string;
  ot: number;
}
export type PromotionType = 'PERCENT_DISCOUNT' | 'BUY_X_GET_Y';

export interface Promotion {
  id: number;
  name: string;
  type: 'PERCENT_DISCOUNT' | 'BUY_X_GET_Y';
  percent: number;
  startAt: string;
  endAt: string;
  active: boolean;

  buyProductIds: (number | null)[];
  freeProductIds: (number | null)[];
}

export interface ExpenseReport {
  id: number;
  date: string;
  description: string;
  amount: number;
  category: 'SalaryPayMent' | 'BuyStock' | 'Cost of utilities' | 'Other';
}

export interface RecieptItem {
  id: number;
  name: string;
  amount: number;
  pricePerUnit: number;
  totalPrice: number;
  size?: string;
}

export interface Reciept {
  id: string;             
  date: string;           
  items: RecieptItem[];      
  subTotal: number;       
  discount: number;       
  totalAmount: number;    
  paymentMethod: 'cash' | 'qr'; 
  cashReceived?: number;  
  change?: number;        
  memberId?: number | null; 
  memberName?: string;   
  cashier: string;        
}