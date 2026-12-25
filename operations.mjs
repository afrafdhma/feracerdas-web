export const columns={
  orders:{id:"Pesanan",customer_id:"Pelanggan",warehouse_id:"Gudang",status:"Status",created_at:"Dibuat"},
  stock:{warehouse_id:"Gudang",product_id:"Produk",units:"Unit tersedia"},
  shipments:{id:"Pengiriman",vehicle_id:"Kendaraan",status:"Status",distance_km:"Jarak (km)"}
};
export function filterRows(rows,keys,query){
  const text=query.trim().toLowerCase();
  return rows.filter(row=>keys.some(key=>String(row[key]??"").toLowerCase().includes(text)));
}
export async function operations(page,container,api,el){
  container.textContent="Memuat data…";
  try{
    const rows=await api("/api/"+page);
    const label=el("label","Filter");const field=el("input");field.type="search";field.placeholder="Cari ID atau nilai";label.append(field);
    const content=el("div");content.className="scroll";
    const keys=Object.keys(columns[page]);
    const refresh=()=>{
      const matches=filterRows(rows,keys,field.value);
      content.replaceChildren();
      if(!matches.length){content.append(el("p",rows.length?"Tidak ada hasil yang cocok.":"Belum ada data."));return;}
      const table=el("table");const head=table.createTHead().insertRow();
      for(const key of keys)head.append(el("th",columns[page][key]));
      const body=table.createTBody();
      for(const row of matches){const tr=body.insertRow();for(const key of keys)tr.append(el("td",row[key]??"—"));}
      content.append(table);
    };
    field.oninput=refresh;container.replaceChildren(label,content);refresh();
  }catch(error){
    const retry=el("button","Coba lagi");retry.onclick=()=>operations(page,container,api,el);
    container.replaceChildren(el("p",error.message),retry);
  }
}
