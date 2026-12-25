export function planInput(depot,orders,vehicles){
  return {depot:[depot.latitude,depot.longitude],speed:40,
    stops:orders.map(o=>({point:[o.latitude,o.longitude],load:[o.kg,o.m3],window:[0,1440]})),
    vehicles:vehicles.map(v=>[v.capacity_kg,v.capacity_m3])};
}
export async function routeMap(panel,api,el){
  panel.textContent="Memuat rute…";
  try{
    const [depots,allOrders,fleet]=await Promise.all(["warehouses","planning","vehicles"].map(key=>api("/api/"+key)));
    if(!panel.isConnected)return;
    if(!depots.length){panel.textContent="Belum ada gudang.";return;}
    const select=el("select");const label=el("label","Gudang");
    for(const d of depots){const option=el("option",d.name);option.value=d.id;select.append(option);}
    label.append(select);
    const output=el("div");panel.replaceChildren(label,output);
    let map,version=0;
    async function draw(){
      const current=++version;
      if(map){map.remove();map=null;}
      output.textContent="Mengoptimalkan rute…";
      try{
        const depot=depots.find(d=>d.id===Number(select.value));
        const orders=allOrders.filter(o=>o.warehouse_id===depot.id);
        const vehicles=fleet.filter(v=>v.warehouse_id===depot.id);
        if(!orders.length || !vehicles.length){output.textContent="Gudang memerlukan pesanan baru dan kendaraan untuk merencanakan rute.";return;}
        const input=planInput(depot,orders,vehicles);
        const plan=await api("/api/optimize",{method:"POST",body:JSON.stringify(input)});
        if(current!==version || !panel.isConnected)return;
        const canvas=el("div");canvas.className="map";output.replaceChildren(canvas);
        map=L.map(canvas).setView(input.depot,11);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
        const bounds=[input.depot];
        plan.routes.forEach((route,i)=>{
          if(!route.length)return;
          const line=[input.depot];const list=el("ol");
          const color=["#266240","#bf511d","#3358a0","#a84586"][i%4];
          for(const [j,idx] of route.entries()){
            const point=input.stops[idx].point;line.push(point);bounds.push(point);
            const title=vehicles[i].plate+" · "+(j+1)+". "+orders[idx].name;
            L.circleMarker(point,{color,radius:6}).addTo(map).bindTooltip(el("span",title));
            list.append(el("li",orders[idx].name+" · Pesanan "+orders[idx].id));
          }
          L.polyline([...line,input.depot],{color}).addTo(map);
          output.append(el("h2",vehicles[i].plate),list);
        });
        map.fitBounds(bounds,{padding:[20,20],maxZoom:15});
        if(plan.unassigned.length)output.append(el("p","Pesanan belum teralokasi: "+plan.unassigned.map(i=>orders[i].id).join(", ")));
      }catch(error){if(current===version)output.textContent=error.message;}
    }
    select.onchange=draw;await draw();
  }catch(error){panel.textContent=error.message;}
}
