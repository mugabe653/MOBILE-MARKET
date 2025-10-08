import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebaseClient';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function OrdersHistory(){
  const [orders, setOrders] = useState([]);
  useEffect(()=>{
    async function load(){
      const user = auth.currentUser;
      if(!user) return;
      try{
        const q = query(collection(db,'orders'), where('customer.email','==', user.email));
        const snap = await getDocs(q);
        const arr=[]; snap.forEach(d=>arr.push({id:d.id, ...d.data()}));
        setOrders(arr);
      }catch(e){ console.error(e); }
    }
    load();
  },[]);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded">
      <h3 className="text-lg font-semibold mb-4">Your Orders</h3>
      {orders.map(o=> (
        <div key={o.id} className="p-3 border rounded mb-2">
          <div>Order: {o.id}</div>
          <div>Status: {o.status}</div>
          <div>Items: {o.items && o.items.length}</div>
        </div>
      ))}
    </div>
  );
}
