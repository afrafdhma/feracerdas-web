export async function charts(panel,api,el){
 panel.textContent="Memuat analitik…";
 try{
  const rows=await api("/api/analytics");const grid=el("div");grid.className="charts";
  for(const [key,label,unit] of [["on_time","Tepat waktu","%"],["utilization","Utilisasi muatan","%"],["cost_per_km","Biaya per km","Rp/km"],["forecast","Ramalan permintaan","unit"]]){
   const card=el("section");card.append(el("h2",label));
   const max=Math.max(1,...rows.map(row=>row[key]??0));
   for(const row of rows){const line=el("div");line.className="barrow";line.append(el("small",row.date.slice(5)));
    const bar=el("meter");bar.min=0;bar.max=max;bar.value=row[key]??0;bar.setAttribute("aria-label",label+" "+row.date);
    line.append(bar,el("span",row[key]==null?"—":new Intl.NumberFormat("id-ID",{maximumFractionDigits:2}).format(row[key])+" "+unit));card.append(line);}
   grid.append(card);
  }
  panel.replaceChildren(grid);
 }catch(error){panel.textContent=error.message;}
}
