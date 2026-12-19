import { createContext, useContext, useEffect, useMemo, useState } from 'react';
const ShopContext = createContext(null);
export function ShopProvider({children}) {
 const [cart,setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('daneh_cart') || '[]'); } catch { return []; } });
 useEffect(() => localStorage.setItem('daneh_cart',JSON.stringify(cart)),[cart]);
 const add = (product,quantity=1) => setCart(old => { const found=old.find(x=>x._id===product._id); return found ? old.map(x=>x._id===product._id?{...x,quantity:Math.min(x.quantity+quantity,product.stock)}:x) : [...old,{...product,quantity:Math.min(quantity,product.stock)}]; });
 const update = (id,quantity) => setCart(old=>old.map(x=>x._id===id?{...x,quantity:Math.max(1,Math.min(Number(quantity)||1,x.stock))}:x));
 const remove = id => setCart(old=>old.filter(x=>x._id!==id));
 const clear = () => setCart([]);
 const value = useMemo(()=>({cart,add,update,remove,clear,count:cart.reduce((s,x)=>s+x.quantity,0),subtotal:cart.reduce((s,x)=>s+x.price*x.quantity,0)}),[cart]);
 return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
export const useShop=()=>useContext(ShopContext);
