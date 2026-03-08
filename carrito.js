// carrito.js - Manejo del carrito (dropdown toggle + badge)

function obtenerCarrito() {
  return JSON.parse(localStorage.getItem('carrito')) || [];
}

function guardarCarrito(carrito) {
  localStorage.setItem('carrito', JSON.stringify(carrito));
}

function actualizarBadge() {
  const carrito = obtenerCarrito();
  const total = carrito.reduce((s, p) => s + p.cantidad, 0);
  const span = document.querySelector('.contar-pro');
  if (span) span.textContent = total;
}

function renderCarritoDropdown() {
  const carrito = obtenerCarrito();
  const tbody = document.querySelector('.list-cart tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  let totalGeneral = 0;

  carrito.forEach((p, i) => {
    totalGeneral += p.precio * p.cantidad;
    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + (i + 1) + '</td>' +
      '<td><img src="' + p.imagen + '" style="width:45px;border-radius:6px;"></td>' +
      '<td>' + p.nombre + '<br><small>x' + p.cantidad + '</small></td>' +
      '<td>$' + (p.precio * p.cantidad).toFixed(2) + '</td>' +
      '<td><button class="btn-rm" data-id="' + p.id + '" style="background:none;border:none;color:#e74c3c;cursor:pointer;font-size:18px;">&#x2715;</button></td>';
    tbody.appendChild(tr);
  });

  if (carrito.length) {
    const trTotal = document.createElement('tr');
    trTotal.innerHTML = '<td colspan="3"><strong>Total</strong></td><td colspan="2"><strong>$' + totalGeneral.toFixed(2) + '</strong></td>';
    tbody.appendChild(trTotal);
    const trBtn = document.createElement('tr');
    trBtn.innerHTML = '<td colspan="5" style="text-align:center;"><a href="cart.html" style="display:inline-block;padding:8px 22px;background:#e74c3c;color:#fff;border-radius:6px;text-decoration:none;margin-top:6px;">Ver carrito</a></td>';
    tbody.appendChild(trBtn);
  } else {
    const trVacio = document.createElement('tr');
    trVacio.innerHTML = '<td colspan="5" style="text-align:center;padding:14px;">El carrito esta vacio</td>';
    tbody.appendChild(trVacio);
  }

  document.querySelectorAll('.btn-rm').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      let c = obtenerCarrito();
      c = c.filter(function(p) { return String(p.id) !== String(btn.dataset.id); });
      guardarCarrito(c);
      actualizarBadge();
      renderCarritoDropdown();
    });
  });
}

function initCarritoToggle() {
  const carritoDiv = document.querySelector('.carrito');
  const tabla = document.querySelector('.list-cart');
  if (!carritoDiv || !tabla) return;

  // Hide by default
  tabla.style.display = 'none';
  tabla.style.position = 'absolute';
  tabla.style.right = '0';
  tabla.style.top = '100%';
  tabla.style.zIndex = '9999';
  tabla.style.background = '#fff';
  tabla.style.boxShadow = '0 4px 16px rgba(0,0,0,0.18)';
  tabla.style.borderRadius = '8px';
  tabla.style.minWidth = '320px';
  tabla.style.padding = '8px';

  // Make parent relative for positioning
  const parent = carritoDiv.closest('form') || carritoDiv.parentElement;
  if (parent) parent.style.position = 'relative';

  carritoDiv.style.cursor = 'pointer';
  carritoDiv.addEventListener('click', function(e) {
    e.stopPropagation();
    const visible = tabla.style.display !== 'none';
    tabla.style.display = visible ? 'none' : 'table';
    if (!visible) renderCarritoDropdown();
  });

  document.addEventListener('click', function() {
    tabla.style.display = 'none';
  });

  tabla.addEventListener('click', function(e) {
    e.stopPropagation();
  });
}

document.addEventListener('DOMContentLoaded', function() {
  actualizarBadge();
  renderCarritoDropdown();
  initCarritoToggle();
});