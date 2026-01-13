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
  avatar: string,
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
  exp: string;
  checkdate: string;
}
export interface Member {
  id: number;
  name: string;
  gender: string;
  phone: string;
  point: number;
  register: string;
  status: string;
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
  id: string;
  date: string;
  checker: string;
  items: { name: string; amount: number }[];
  totalAmount: number;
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
}

export interface Promotion {
  id: number;
  name: string;
  product: string;
  size?: string;
  qty: number;
  discount: number;
}
