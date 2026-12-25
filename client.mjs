export async function request(path, token, options={}) {
  const headers={"Content-Type":"application/json"};
  if(token) headers.Authorization="Bearer "+token;
  const response=await fetch(path,{...options,headers});
  if(!response.ok) {
    const message=await response.json().catch(()=>null);
    throw new Error(typeof message==="string"?message:"Permintaan gagal ("+response.status+")");
  }
  return response.status===204 ? null : response.json();
}
