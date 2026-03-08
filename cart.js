// cart.js - Pagina del carrito (cart.html)
// IDs del HTML:
//   tbody tabla:     carrito-items
//   subtotal:        subtotal-resumen
//   domicilio:       domicilio-resumen
//   descuento:       descuento-resumen
//   total:           total-resumen

var DOMICILIO = 5000;

function obtenerCarrito() {
  return JSON.parse(localStorage.getItem('carrito')) || [];
}

function guardarCarrito(c) {
  localStorage.setItem('carrito', JSON.stringify(c));
}

function calcularSubtotal(c) {
  return c.reduce(function(s, i) { return s + i.precio * i.cantidad; }, 0);
}

function actualizarBadge() {
  var t = obtenerCarrito().reduce(function(s, i) { return s + i.cantidad; }, 0);
  var span = document.querySelector('.contar-pro');
  if (span) span.textContent = t;
}

function setTotales(carrito) {
  var subtotal = calcularSubtotal(carrito);
  var total    = subtotal + DOMICILIO;

  var elSub = document.getElementById('subtotal-resumen');
  if (elSub) elSub.textContent = '$' + subtotal.toLocaleString('es-CO');

  var elDom = document.getElementById('domicilio-resumen');
  if (elDom) elDom.textContent = '$' + DOMICILIO.toLocaleString('es-CO');

  var elDes = document.getElementById('descuento-resumen');
  if (elDes) elDes.textContent = '-$0.00';

  var elTot = document.getElementById('total-resumen');
  if (elTot) elTot.textContent = '$' + total.toLocaleString('es-CO');
}

function renderizarCarrito() {
  var carrito = obtenerCarrito();
  var tbody   = document.getElementById('carrito-items');

  actualizarBadge();
  setTotales(carrito);

  if (!tbody) return;

  tbody.innerHTML = '';

  if (carrito.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" style="text-align:center;padding:40px;">' +
      '<h5 style="color:#aaa;">Tu carrito esta vacio</h5>' +
      '<a href="index.html" class="btn btn-warning mt-2">Ver productos</a>' +
      '</td></tr>';
    return;
  }

  carrito.forEach(function(item, idx) {
    var subtotal = item.precio * item.cantidad;
    var img      = item.imagen || './images/b1.png';
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + (idx + 1) + '</td>' +
      '<td>' +
        '<div style="display:flex;align-items:center;gap:10px;">' +
          '<img src="' + img + '" alt="" style="width:52px;height:52px;object-fit:cover;border-radius:6px;">' +
          '<span>' + item.nombre + '</span>' +
        '</div>' +
      '</td>' +
      '<td>$' + Number(item.precio).toLocaleString('es-CO') + '</td>' +
      '<td>' +
        '<div style="display:flex;align-items:center;gap:6px;">' +
          '<button class="btn-qty" data-idx="' + idx + '" data-delta="-1" ' +
            'style="width:28px;height:28px;border:1px solid #ddd;border-radius:4px;' +
            'background:#f5f5f5;cursor:pointer;font-size:16px;line-height:1;">-</button>' +
          '<span style="min-width:28px;text-align:center;font-weight:600;">' + item.cantidad + '</span>' +
          '<button class="btn-qty" data-idx="' + idx + '" data-delta="1" ' +
            'style="width:28px;height:28px;border:1px solid #ddd;border-radius:4px;' +
            'background:#f5f5f5;cursor:pointer;font-size:16px;line-height:1;">+</button>' +
        '</div>' +
      '</td>' +
      '<td>$' + subtotal.toLocaleString('es-CO') + '</td>' +
      '<td>' +
        '<button class="btn-remove" data-idx="' + idx + '" ' +
          'style="background:none;border:none;color:#e74c3c;cursor:pointer;font-size:22px;" ' +
          'title="Eliminar">&times;</button>' +
      '</td>';
    tbody.appendChild(tr);
  });

  attachEvents();
}

function attachEvents() {
  document.querySelectorAll('.btn-qty').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var c   = obtenerCarrito();
      var idx = parseInt(btn.dataset.idx);
      c[idx].cantidad += parseInt(btn.dataset.delta);
      if (c[idx].cantidad <= 0) c.splice(idx, 1);
      guardarCarrito(c);
      renderizarCarrito();
    });
  });

  document.querySelectorAll('.btn-remove').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var c   = obtenerCarrito();
      c.splice(parseInt(btn.dataset.idx), 1);
      guardarCarrito(c);
      renderizarCarrito();
    });
  });
}

document.addEventListener('DOMContentLoaded', function() {
  renderizarCarrito();
});