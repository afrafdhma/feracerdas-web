import test from "node:test";
import assert from "node:assert/strict";
import { formatDistance } from "./app.mjs";

test("jarak memakai satuan kilometer", () => {
  assert.equal(formatDistance(3.25), "3,3 km");
});
import { filterRows } from "./operations.mjs";
test("filter status dan ID",()=>{
  const rows=[{id:1,status:"new"},{id:2,status:"delivered"}];
  assert.deepEqual(filterRows(rows,["id","status"]," DELI "),[rows[1]]);
  assert.deepEqual(filterRows(rows,["id"],"3"),[]);
});
import { planInput } from "./map.mjs";
test("peta memakai koordinat dan muatan pesanan",()=>{
 const input=planInput({latitude:-7,longitude:112},[{latitude:-8,longitude:113,kg:7,m3:2}],[{capacity_kg:10,capacity_m3:3}]);
 assert.deepEqual(input.stops[0],{point:[-8,113],load:[7,2],window:[0,1440]});
});
