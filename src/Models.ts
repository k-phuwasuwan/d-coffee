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
  id: string | number;
  date: string;
  shopName: string;      
  shopPhone: string;     
  location: string;      
  buyerName: string;     
  status: 'success' | 'pending' | 'cancelled';
  items: BuyItem[];
  totalPrice: number;    
  discount: number;      
  netTotal: number;     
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
  percent?: number;
  buyProductId?: number;
  freeProductId?: number;
  startAt: string;
  endAt: string;
  active: boolean;
}
