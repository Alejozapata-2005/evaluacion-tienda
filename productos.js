const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
  cargarProductos();
});

async function cargarProductos() {
  const container = document.getElementById('productos-container');
  if (!container) return;

  container.innerHTML = '<p class="productos-msg">Cargando productos...</p>';

  try {
    const res = await fetch(`${API_URL}/productos`);
    if (!res.ok) throw new Error('Error al obtener productos');
    const productos = await res.json();

    if (!productos.length) {
      container.innerHTML = '<p class="productos-msg">No hay productos disponibles.</p>';
      return;
    }

    container.innerHTML = '';
    productos.forEach(p => {
      const precio = parseFloat(p.precio).toFixed(2);
      const imagen = p.imagen || 'images/default.jpg';
      const descripcion = p.descripcion || '';

      const card = document.createElement('div');
      card.className = 'producto-card';
      card.innerHTML =
        '<div class="card-img-wrap">' +
          '<img src="' + imagen + '" alt="' + p.nombre + '" loading="lazy">' +
        '</div>' +
        '<div class="card-body">' +
          '<h3 class="card-nombre">' + p.nombre + '</h3>' +
          (descripcion ? '<p class="card-descripcion">' + descripcion + '</p>' : '') +
          '<p class="card-precio">$' + parseFloat(precio).toLocaleString('es-CO') + '</p>' +
          '<button class="btn-agregar"' +
            ' data-id="' + p.id + '"' +
            ' data-nombre="' + p.nombre + '"' +
            ' data-precio="' + precio + '"' +
            ' data-imagen="' + imagen + '">' +
            'Agregar al carrito' +
          '</button>' +
        '</div>';

      container.appendChild(card);
    });

    // Eventos agregar al carrito
    container.querySelectorAll('.btn-agregar').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = {
          id:      btn.dataset.id,
          nombre:  btn.dataset.nombre,
          precio:  parseFloat(btn.dataset.precio),
          imagen:  btn.dataset.imagen,
          cantidad: 1
        };
        agregarAlCarrito(item);
        // Feedback visual
        const orig = btn.textContent;
        btn.textContent = 'Agregado!';
        btn.style.background = '#27ae60';
        btn.style.color = '#fff';
        setTimeout(() => {
          btn.textContent = orig;
          btn.style.background = '';
          btn.style.color = '';
        }, 900);
      });
    });

  } catch (err) {
    container.innerHTML = '<p class="productos-msg" style="color:#e74c3c;">Error al cargar productos: ' + err.message + '</p>';
  }
}

function agregarAlCarrito(item) {
  let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
  const idx = carrito.findIndex(p => String(p.id) === String(item.id));
  if (idx >= 0) {
    carrito[idx].cantidad++;
  } else {
    carrito.push(item);
  }
  localStorage.setItem('carrito', JSON.stringify(carrito));
  actualizarContador();
  if (typeof renderCarritoDropdown === 'function') renderCarritoDropdown();
}

function actualizarContador() {
  const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
  const total = carrito.reduce((s, p) => s + p.cantidad, 0);
  const span = document.querySelector('.contar-pro');
  if (span) span.textContent = total;
}