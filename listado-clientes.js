// variables globales 
let d = document;
let tablePro = d.querySelector("#tablaCli")
let searchInput = d.querySelector("#search-input")

//funcion para obtener el rol del usuario
let getUserRole = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    return user && user.rol ? user.rol : null;
};

//evento oara probar el campo de buscar 

searchInput.addEventListener("keyup", () =>{
    console.log(searchInput.value)   
})

d.addEventListener("DOMContentLoaded", ()=>{
    getTableData();
});

// funcion para traer los datos de la bd a la tabla 
let getTableData = async () =>{
    let url = "http://localhost:3000/api/clientes";
    try {
    let respuesta = await fetch(url,{
    method: "Get",
    headers: {
        "Content-Type" : "application/json"
    }
  }); 

  if(respuesta.status === 204){
    console.log(" No se encuentras datos en la bd")
  }else{
   let tableData = await respuesta.json();
   console.log(tableData)
   //agregar los datos a localStorage
   localStorage.setItem("datosTabla",JSON.stringify(tableData))
   //agregar los datos a la tabla 
   tableData.forEach((dato, i) => {
    let row = d.createElement("tr");
    row.innerHTML = `
      <td>${i}</td>
      <td>${dato.nombre}</td>
      <td>${dato.apellido}</td>
      <td>${dato.email}</td>
      <td>${dato.celular}</td>
      <td>${dato.direccion}</td>
      
      <td>
         <button id="btn-edit" onclick="editDataTable(${i})" type="button" class="btn btn-warning">
           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">
           <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>
           <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/>
           </svg>
          </button>
       
       
           <button id="btn-delete" onclick="deleteDataTable(${dato.id_cliente})" type="button" class="btn btn-danger">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash" viewBox="0 0 16 16">
              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
              <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
              </svg>
          
          </button>

      </td>


    `;
    tablePro.appendChild(row)
   });
    }
  } catch (error) {
    console.log(error)
  }
   
};

//funcion para editar clientes de la tabla 

let editDataTable = (index)=>{
     let clients = [];
     let clientsSave = JSON.parse(localStorage.getItem("datosTabla")) 
     if (clientsSave != null) {
      clients = clientsSave; 
     } 
    
     let singleClient = clients[index];
     if(singleClient){
      // Extraer el ID: primero busca 'id', luego 'id_cliente'
      let clientId = singleClient.id || singleClient.id_cliente;
      singleClient.id = clientId;
      
      console.log("Cliente a editar:", singleClient);
      console.log("ID del cliente:", clientId);
      
      localStorage.setItem("clientEdit", JSON.stringify(singleClient))
      localStorage.removeItem("datosTabla");
      location.href = "../crear-cliente.html";
    }else{
      alert("No se encontró el cliente a editar");
    }
}

// funcion para eliminar clientes 

let deleteDataTable = (id) =>{
  //verificar rol del usuario
  let userRole = getUserRole();
  if(userRole === "vendedor"){
    alert("No se puede, no tienes permisos para eliminar clientes");
    return;
  }
  
  if(confirm("¿Estás seguro de que deseas eliminar este cliente?")){
    let clients = [];
    let clientsSave = JSON.parse(localStorage.getItem("datosTabla")) 
    if (clientsSave != null) {
      clients = clientsSave; 
    }
    
    let url = `http://localhost:3000/api/clientes/${id}`;
    try {
      fetch(url, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        }
      }).then(respuesta => {
        if(respuesta.status === 200 || respuesta.ok){
          // Eliminar del array de localStorage
          let index = clients.findIndex(c => c.id_cliente === id);
          if(index > -1){
            clients.splice(index, 1);
            localStorage.setItem("datosTabla", JSON.stringify(clients));
          }
          // Recargar la tabla
          alert("Cliente eliminado correctamente");
          location.reload();
        }else{
          alert("Error al eliminar el cliente");
        }
      });
    } catch (error) {
      console.log(error);
      alert("Error: " + error.message);
    }
  }
}




