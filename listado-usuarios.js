const API_USUARIOS = 'http://localhost:3000/api/usuarios'
const ROLES_VALIDOS = ['administrador', 'vendedor']

// ─── Cargar todos los usuarios en la tabla ────────────────────────
async function cargarUsuarios() {
  try {
    const res = await fetch(API_USUARIOS)
    const usuarios = await res.json()

    const tbody = document.getElementById('tabla-usuarios')
    tbody.innerHTML = ''

    if (usuarios.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center">No hay usuarios registrados</td></tr>'
      return
    }

    usuarios.forEach(u => {
      tbody.innerHTML += `
        <tr>
          <td>${u.id}</td>
          <td>${u.usuario}</td>
          <td><span class="badge badge-primary">${u.rol}</span></td>
          <td>—</td>
          <td>
            <button class="btn btn-warning btn-sm" onclick="editarUsuario(${u.id}, '${u.usuario}', '${u.rol}')">
              <i class="fas fa-edit"></i> Editar
            </button>
            <button class="btn btn-danger btn-sm ml-1" onclick="eliminarUsuario(${u.id}, '${u.usuario}')">
              <i class="fas fa-trash"></i> Eliminar
            </button>
          </td>
        </tr>`
    })
  } catch (error) {
    console.error('Error al cargar usuarios:', error)
    alert('Error de conexión al cargar usuarios')
  }
}

// ─── Editar usuario ───────────────────────────────────────────────
async function editarUsuario(id, usuarioActual, rolActual) {
  const nuevoUsuario = prompt('Nombre de usuario:', usuarioActual)
  if (nuevoUsuario === null) return

  const nuevoRol = prompt(`Rol (${ROLES_VALIDOS.join(' / ')}):`, rolActual)
  if (nuevoRol === null) return

  if (!ROLES_VALIDOS.includes(nuevoRol.toLowerCase().trim())) {
    alert(`Rol inválido. Debe ser: ${ROLES_VALIDOS.join(', ')}`)
    return
  }

  const nuevaContrasena = prompt('Nueva contraseña (dejar vacío para no cambiar):', '')

  const datos = {
    usuario: nuevoUsuario.trim(),
    rol: nuevoRol.toLowerCase().trim()
  }
  if (nuevaContrasena && nuevaContrasena.trim() !== '') {
    datos.contrasena = nuevaContrasena.trim()
  }

  try {
    const res = await fetch(`${API_USUARIOS}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    })

    const data = await res.json()
    if (res.ok) {
      alert(`✅ ${data.message}`)
      cargarUsuarios()
    } else {
      alert(`❌ Error: ${data.message}`)
    }
  } catch (error) {
    console.error('Error al actualizar usuario:', error)
    alert('Error de conexión con el servidor')
  }
}

// ─── Eliminar usuario ─────────────────────────────────────────────
async function eliminarUsuario(id, nombre) {
  if (!confirm(`¿Seguro que deseas eliminar al usuario "${nombre}"? Esta acción no se puede deshacer.`)) return

  try {
    const res = await fetch(`${API_USUARIOS}/${id}`, {
      method: 'DELETE'
    })

    const data = await res.json()
    if (res.ok) {
      alert(`✅ ${data.message}`)
      cargarUsuarios()
    } else {
      alert(`❌ Error: ${data.message}`)
    }
  } catch (error) {
    console.error('Error al eliminar usuario:', error)
    alert('Error de conexión con el servidor')
  }
}

// ─── Inicialización ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', cargarUsuarios)
