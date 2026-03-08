const API_USUARIOS = 'http://localhost:3000/api/usuarios'

// ─── Referencias DOM ───────────────────────────────────────────────
const form = document.getElementById('formulario-usuario')
const inputRol = document.getElementById('rol')
const inputUsuario = document.getElementById('usuario')
const inputContrasena = document.getElementById('contrasena')
const inputConfirmar = document.getElementById('confirmar_contrasena')

// ─── Cargar lista de usuarios en la tabla ─────────────────────────
async function cargarUsuarios() {
  try {
    const res = await fetch(API_USUARIOS)
    const usuarios = await res.json()

    const tbody = document.getElementById('tabla-usuarios')
    if (!tbody) return

    tbody.innerHTML = ''
    usuarios.forEach(u => {
      tbody.innerHTML += `
        <tr>
          <td>${u.id}</td>
          <td>${u.rol}</td>
          <td>${u.usuario}</td>
          <td>
            <a href="listado-usuarios.html" class="btn btn-warning btn-sm">Ver todos</a>
          </td>
        </tr>`
    })
  } catch (error) {
    console.error('Error al cargar usuarios:', error)
  }
}

// ─── Crear usuario ────────────────────────────────────────────────
async function crearUsuario(e) {
  e.preventDefault()

  const contrasena = inputContrasena.value.trim()
  const confirmar = inputConfirmar ? inputConfirmar.value.trim() : contrasena

  if (contrasena !== confirmar) {
    alert('Las contraseñas no coinciden')
    return
  }

  const datos = {
    rol: inputRol.value,
    usuario: inputUsuario.value.trim(),
    contrasena: contrasena
  }

  try {
    const res = await fetch(API_USUARIOS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    })

    const data = await res.json()

    if (res.ok) {
      alert(`✅ ${data.message}`)
      form.reset()
      cargarUsuarios()
    } else {
      alert(`❌ Error: ${data.message}`)
    }
  } catch (error) {
    console.error('Error al crear usuario:', error)
    alert('Error de conexión con el servidor')
  }
}

// ─── Inicialización ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  if (form) form.addEventListener('submit', crearUsuario)
  cargarUsuarios()
})
