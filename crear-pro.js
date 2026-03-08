// variables globales 

let d = document;
let nameInput = d.querySelector("#productos-select")
let priceInput = d.querySelector("#precio-pro")
let stockInput = d.querySelector("#stock-pro")
let descriptionInput = d.querySelector("#des-pro")
let imagen = d.querySelector("#imagen-pro")
let btnCreate = d.querySelector(".btn-create")
let productEdit = null;
let isEditing = false;

//evento para cargar datos si es edición
d.addEventListener("DOMContentLoaded", ()=>{
   loadProductData();
});

//evento del botonn

btnCreate.addEventListener("click", ()=>{
   let dataProduct =  getDataProduct();
   if(isEditing){
      updateDataProduct(dataProduct, productEdit.id)
   }else{
      sendDataProduct(dataProduct)
   }
})

//cargar datos de producto a editar
let loadProductData = () =>{
   let savedProduct = JSON.parse(localStorage.getItem("productEdit"));
   if(savedProduct){
      productEdit = savedProduct;
      isEditing = true;
      //rellenar los campos
      nameInput.value = savedProduct.nombre;
      descriptionInput.value = savedProduct.descripcion;
      priceInput.value = savedProduct.precio;
      stockInput.value = savedProduct.stock;
      imagen.src = savedProduct.imagen;
      //cambiar texto del boton
      btnCreate.textContent = "Actualizar Producto";
      //limpiar localStorage
      localStorage.removeItem("productEdit");
   }
};



//funcion que valide formulario ob
let getDataProduct = () =>{
   let product;
    if (nameInput.value && priceInput.value && stockInput.value && descriptionInput.value && imagen.src  ) {
         product = {
            nombre: nameInput.value,
            descripcion: descriptionInput.value,
            precio: priceInput.value,
            stock: stockInput.value,
            imagen: imagen.src
         }
         priceInput.value = "";
         descriptionInput.value = "";
         stockInput.value = "";
         imagen.src= "https://m.media-amazon.com/images/I/61XV8PihCwL._SY250_.jpg";
         console.log(product)
    }else{
        alert(" todos los campos son obligatorios  ")
    }

    return product;
};


let sendDataProduct = async (data) =>{
  let url = "http://localhost:3000/api/productos";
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

let updateDataProduct = async (data, id) =>{
  let url = `http://localhost:3000/api/productos/${id}`;
  try {
    let respuesta = await fetch(url,{
    method: "PUT",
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
   //redirigir a la lista
   location.href = "../listado-pro.html";
    }

  } catch (error) {
    console.log(error)
  }
}
