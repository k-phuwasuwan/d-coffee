export interface Product {
  id: number;
  name: string;
  price: number;
  size: string;
  image: string;
}

export interface User {
  id: number;
  email: string;
  password: string;
  role: string;
}

export interface Stock{
  id:number;
  name:string;
  total:number;
  qty:number;
  used:number;
  exp:string
  checkdate:string

}
export interface Member{
  id:number
  name:string
  phone:string
  point:number
  status:'Active' | 'In-Active'
}