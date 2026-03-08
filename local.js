// variables globales 
const d = document;
let nameUser = d.querySelector("#nombre-usuario");
let btnLogout = d.querySelector("#btnLogout")

d.addEventListener("DOMContentLoaded", () =>{
    getUser();
})

//funcion para obtener el rol del usuario
let getUserRole = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    return user && user.rol ? user.rol : null;
};

//funcion para poner el nombre
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    if(user && user.rol){
        nameUser.textContent = user.rol;
    }else{
        // Si no hay sesión, redirigir a login
        alert("Por favor inicia sesión");
        location.href = "../login.html";
    }
};

//evento para logout
btnLogout.addEventListener("click", ()=>{
    localStorage.removeItem("userLogin");
    location.href = "../login.html";
})