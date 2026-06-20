import React, { useEffect, useState } from "react";
import "./TablesManagement.css";

const initialTableState = {
tableNumber:"",
seats:"",
price:"",
tableType:"",
imageUrl:null
};

const TablesManagement = ({ cafeId, onSuccess }) => {

const [tables,setTables] = useState([]);
const [showPopup,setShowPopup] = useState(false);
const [editingId,setEditingId] = useState(null);

const [table,setTable] = useState(initialTableState);

const fetchTables = async () => {
if(!cafeId){
setTables([]);
return;
}

try{
console.log("Fetching tables for cafe:", cafeId);

const res = await fetch(`http://localhost:8080/api/tables/cafe/${cafeId}`);
const data = await res.json();

console.log("TABLE DATA:", data);

if(Array.isArray(data)){
setTables(data);
}else{
setTables([]);
}

}catch(err){
console.error(err);
}

};

useEffect(()=>{

fetchTables();

},[cafeId]);

const handleChange=(e)=>{

const {name,value}=e.target;

setTable({
...table,
[name]:value
});

};

const handleImageUpload=(e)=>{

const file = e.target.files[0];

if(file){

const reader = new FileReader();

reader.onloadend = () => {

setTable({
...table,
imageUrl:reader.result
});

};

reader.readAsDataURL(file);

}

};

const saveTable=async()=>{
if(!cafeId){
alert("Please select a cafe first.");
return;
}

const url = editingId
? `http://localhost:8080/api/tables/${editingId}`
: "http://localhost:8080/api/tables";

const method = editingId ? "PUT" : "POST";

await fetch(url,{

method,
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
...table,
cafeId:Number(cafeId)
})

});
setTable(initialTableState);

setShowPopup(false);
setEditingId(null);

fetchTables();
onSuccess?.(editingId ? "Table updated successfully." : "Table added successfully.");

};

const editTable=(t)=>{

setEditingId(t.id);

setTable({
tableNumber:t.tableNumber,
seats:t.seats,
price:t.price,
tableType:t.tableType,
imageUrl:t.imageUrl
});

setShowPopup(true);

};

const deleteTable = async (id) => {

const confirmDelete = window.confirm("Are you sure you want to delete this table?");

if(!confirmDelete){
return;
}

try{

await fetch(`http://localhost:8080/api/tables/${id}`,{
method:"DELETE"
});

fetchTables();
onSuccess?.("Table deleted successfully.");

}catch(err){

console.error("Delete failed",err);

}

};


return(

<div className="tables-section">

<div className="tables-header">

<h2>Tables</h2>

<button
className="add-btn"
onClick={()=>{
setTable(initialTableState);
setEditingId(null);
setShowPopup(true);
}}
>
+ Add Table
</button>

</div>

<div className="tables-grid">

{!cafeId ? (
<p>Please select a cafe to manage tables.</p>
) : tables.length === 0 ? (
<p>No tables added for this cafe yet.</p>
) : tables.map(t=>(

<div key={t.id} className="table-card">

<div className="table-image">

{t.imageUrl && (
  <img src={t.imageUrl} alt="table"/>
)}


<div className="table-actions">

<span onClick={()=>editTable(t)}>✏️</span>
<span onClick={()=>deleteTable(t.id)}>🗑</span>

</div>

</div>

<h3>{t.tableType}</h3>

<p>Table No : {t.tableNumber}</p>

<p>Seats : {t.seats}</p>

<p className="price">₹{t.price}</p>

</div>

))}

</div>

{showPopup && (

<div className="popup">

<div className="popup-content">

<h3>{editingId ? "Edit Table" : "Add Table"}</h3>

<input
name="tableNumber"
placeholder="Table Number"
value={table.tableNumber}
onChange={handleChange}
/>

<input
name="seats"
placeholder="Number of Seats"
value={table.seats}
onChange={handleChange}
/>

<input
name="price"
placeholder="Price"
value={table.price}
onChange={handleChange}
/>

<input
name="tableType"
placeholder="Table Theme (Birthday / Couple)"
value={table.tableType}
onChange={handleChange}
/>

<input
type="file"
accept="image/*"
onChange={handleImageUpload}
/>

<div className="popup-buttons">

<button className="save-btn" onClick={saveTable}>
Save
</button>

<button className="cancel-btn" onClick={()=>setShowPopup(false)}>
Cancel
</button>

</div>

</div>

</div>

)}

</div>

);

};

export default TablesManagement;






// import React, { useEffect, useState } from "react";
// import "./TablesManagement.css";

// const TablesManagement = () => {

// const [tables,setTables] = useState([]);
// const [showPopup,setShowPopup] = useState(false);

// const cafeId = localStorage.getItem("cafeId");

// const [table,setTable] = useState({
// tableNumber:"",
// seats:"",
// price:"",
// tableType:"",
// imageUrl:""
// });

// const fetchTables = async () => {

//   try {

//     const res = await fetch(`http://localhost:8080/api/tables/cafe/${cafeId}`);

//     if (!res.ok) {
//       throw new Error("Failed to fetch tables");
//     }

//     const data = await res.json();

//     if (Array.isArray(data)) {
//       setTables(data);
//     } else {
//       setTables([]);
//     }

//   } catch (err) {

//     console.error("Table fetch error:", err);
//     setTables([]);

//   }
// };


// useEffect(()=>{

// if(cafeId){
// fetchTables();
// }

// },[cafeId]);

// const handleChange=(e)=>{

// const {name,value}=e.target;

// setTable({
// ...table,
// [name]:value
// });

// };

// const addTable=async()=>{

// await fetch("http://localhost:8080/api/tables",{

// method:"POST",
// headers:{
// "Content-Type":"application/json"
// },
// body:JSON.stringify({
// ...table,
// cafeId
// })

// });

// setShowPopup(false);

// fetchTables();

// };

// const deleteTable=async(id)=>{

// await fetch(`http://localhost:8080/api/tables/${id}`,{
// method:"DELETE"
// });

// fetchTables();

// };

// return(

// <div className="tables-section">

// <div className="tables-header">

// <h2>Tables</h2>

// <button onClick={()=>setShowPopup(true)} className="add-btn">
// Add Table
// </button>

// </div>

// <div className="tables-grid">

// {tables.map(t=>(

// <div key={t.id} className="table-card">

// <img src={t.imageUrl} alt="table"/>

// <h3>{t.tableType}</h3>

// <p>Table No: {t.tableNumber}</p>

// <p>Seats: {t.seats}</p>

// <p>Price: ₹{t.price}</p>

// <button onClick={()=>deleteTable(t.id)} className="delete-btn">
// Delete
// </button>

// </div>

// ))}

// </div>

// {showPopup && (

// <div className="popup">

// <div className="popup-content">

// <h3>Add Table</h3>

// <input
// name="tableNumber"
// placeholder="Table Number"
// onChange={handleChange}
// />

// <input
// name="seats"
// placeholder="Seats"
// onChange={handleChange}
// />

// <input
// name="price"
// placeholder="Price"
// onChange={handleChange}
// />

// <input
// name="tableType"
// placeholder="Table Theme (Birthday / Couple)"
// onChange={handleChange}
// />

// <input
// name="imageUrl"
// placeholder="Image URL"
// onChange={handleChange}
// />

// <button onClick={addTable}>Save</button>

// <button onClick={()=>setShowPopup(false)}>
// Cancel
// </button>

// </div>

// </div>

// )}

// </div>

// );

// };

// export default TablesManagement;






