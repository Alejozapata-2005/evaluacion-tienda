// variables globales 
let d = document;
let namesIn = d.querySelector("#nombre-cli")
let apellido = d.querySelector("#apellido-cli")
let email = d.querySelector("#email-cli")
let celular = d.querySelector("#celular-cli")
let direccion = d.querySelector("#direccion-cli")
let direccion2 = d.querySelector("#direccion2-cli")
let descripcion = d.querySelector("#descripcion-cli")
let btnCreate = d.querySelector("#btn-create")
let clientEdit = null;
let isEditing = false;

//evento para cargar datos si es edición
d.addEventListener("DOMContentLoaded", ()=>{
   loadClientData();
});

//evento del botonn
btnCreate.addEventListener("click", ()=>{
  let dataClient =  getDataClient();
   if(isEditing){
      updateDataClient(dataClient, clientEdit.id)
   }else{
      sendDataClient(dataClient);
   }
})
 
//cargar datos de cliente a editar
let loadClientData = () =>{
   let savedClient = JSON.parse(localStorage.getItem("clientEdit"));
   if(savedClient){
      clientEdit = savedClient;
      isEditing = true;
      //rellenar los campos
      namesIn.value = savedClient.nombre;
      apellido.value = savedClient.apellido;
      email.value = savedClient.email;
      celular.value = savedClient.celular;
      direccion.value = savedClient.direccion;
      direccion2.value = savedClient.direccion2;
      descripcion.value = savedClient.descripcion;
      //cambiar texto del boton
      btnCreate.textContent = "Actualizar Cliente";
      //limpiar localStorage
      localStorage.removeItem("clientEdit");
   }
};


//funcion que valide formulario ob
let getDataClient = () =>{
   let client;
    if (namesIn.value && apellido.value && email.value && celular.value && direccion.value && direccion2.value && descripcion.value  ){
         client = {
            nombre: namesIn.value,
            apellido: apellido.value,
            email: email.value,
            celular: celular.value,
           direccion: direccion.value,
           direccion2: direccion2.value,
           descripcion: descripcion.value
         }
         namesIn.value = "";
         apellido.value = "";
         email.value = "";
         celular.value = "";
         direccion.value = "";
         direccion2.value = "";
         descripcion.value = "";
 
         console.log(client)
    }else{
        alert(" todos los campos son obligatorios  ")
    }

    return client;
};


let sendDataClient = async (data) =>{
  let url = "http://localhost:3000/api/clientes";
  try {
    let respuesta = await fetch(url,{
    method: "POST",
    headers: {
        "Content-Type" : "application/json"
    },
    body:  JSON.stringify(data)

  }); 

  if(respuesta.status === 406){
    alert("Los datos enviados no son admitidos")
  }else{
   let messaje = await respuesta.json();
   alert(messaje.message)
    }

  } catch (error) {
    console.log(error)
  }
}

let updateDataClient = async (data, id) =>{
  console.log("Intentando actualizar cliente con ID:", id);
  console.log("Datos a enviar:", data);
  
  if(!id){
    alert("Error: No se encontró el ID del cliente para actualizar");
    return;
  }
  
  let url = `http://localhost:3000/api/clientes/${id}`;
  console.log("URL de actualización:", url);
  
  try {
    let respuesta = await fetch(url,{
    method: "PUT",
    headers: {
        "Content-Type" : "application/json"
    },
    body:  JSON.stringify(data)

  }); 

  console.log("Status de respuesta:", respuesta.status);
  
  if(respuesta.status === 404){
    alert("Error 404: Verifica que el servidor esté corriendo y que el cliente exista");
  }else if(respuesta.status === 406){
    alert("Los datos enviados no son admitidos")
  }else if(respuesta.ok){
   let messaje = await respuesta.json();
   alert(messaje.message)
   //redirigir a la lista
   location.href = "../listado-clientes.html";
  }else{
    let messaje = await respuesta.json();
    alert("Error: " + messaje.message);
  }

  } catch (error) {
    console.log("Error en actualización:", error);
    alert("Error de conexión: " + error.message);
  }
}
