//variables globales del formulario del login 
const d = document;
userInput = d.querySelector("#usuarioForm");
passInput = d.querySelector("#contraForm");
btnLogin = d.querySelector(".btnLogin");

//evento al boton del formulario 

btnLogin.addEventListener("click", () => {
   let dataForm =  GetData();
   sendData(dataForm)
})


//validacion de formulario 

let GetData = () =>{
   let user;
    if (userInput.value && passInput.value ) {
         user = {
            usuario: userInput.value,
            contrasena: passInput.value
         }
         userInput.value = "";
         passInput.value = "";
    }else{
        alert(" Las credenciales son obligatorias ")
    }
    console.log(user)
    return user;
}


//funcion para resivir los datos y realizar la peticion
//realizar peticion 

let sendData = async (data) =>{
  let url = "http://localhost:3000/api/login";
  try {
    let respuesta = await fetch(url,{
    method: "POST",
    headers: {
        "Content-Type" : "application/json"
    },
    body:  JSON.stringify(data)

  }); 

  if(respuesta.status === 401){
    alert("Las credenciales son incorrectas ")
  }else{
   let userLogin = await respuesta.json();
  //console.log(userLogin)
  alert(`Bienvenido: ${userLogin.rol}`)
  //guardar datos en localstorage 
  localStorage.setItem("userLogin", JSON.stringify(userLogin))
  location.href = "../index.html";
    }

  } catch (error) {
    console.log(error)
  }
   
};
