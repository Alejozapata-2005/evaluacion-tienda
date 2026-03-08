// ============================================================
// thankyou.js - Muestra la confirmación del pedido
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
  mostrarConfirmacion();
});

function mostrarConfirmacion() {
  var datos = null;
  try { datos = JSON.parse(localStorage.getItem('ultimo_pedido')); } catch(e) {}

  // Numero de pedido
  var elNum = document.getElementById('numero-pedido-final') ||
              document.querySelector('.order-number, .numero-pedido');

  if (!datos) {
    if (elNum) elNum.textContent = '#PED-' + Date.now().toString().slice(-6);
    return;
  }

  // Rellenar datos del pedido
  if (elNum) elNum.textContent = '#PED-' + String(datos.id).padStart(5,'0');

  var elNombre = document.getElementById('nombre-cliente-final') ||
                 document.querySelector('.cliente-nombre');
  if (elNombre) elNombre.textContent = datos.nombre;

  var elEmail = document.getElementById('email-final') ||
                document.querySelector('.email-confirmacion');
  if (elEmail) elEmail.textContent = datos.email;

  var elMetodo = document.getElementById('metodo-pago-final') ||
                 document.querySelector('.metodo-pago');
  if (elMetodo) elMetodo.textContent = datos.metodo_pago;

  var elTotal = document.getElementById('total-final') ||
                document.querySelector('.total-final, .order-total');
  if (elTotal) elTotal.textContent = '$' + Number(datos.total).toLocaleString('es-CO');

  // Detalle de productos
  var elItems = document.getElementById('items-pedido-final') ||
                document.querySelector('.order-items, .detalle-pedido');
  if (elItems && datos.items && datos.items.length > 0) {
    var html = '<ul class="list-group">';
    datos.items.forEach(function(item) {
      html +=
        '<li class="list-group-item d-flex justify-content-between">' +
          '<span>' + item.nombre + ' <span class="badge bg-secondary">' + item.cantidad + '</span></span>' +
          '<strong>$' + Number(item.precio * item.cantidad).toLocaleString('es-CO') + '</strong>' +
        '</li>';
    });
    if (datos.domicilio) {
      html += '<li class="list-group-item d-flex justify-content-between"><span>Domicilio</span><strong>$' + Number(datos.domicilio).toLocaleString('es-CO') + '</strong></li>';
    }
    html += '<li class="list-group-item d-flex justify-content-between bg-light fw-bold"><span>TOTAL</span><strong>$' + Number(datos.total).toLocaleString('es-CO') + '</strong></li>';
    html += '</ul>';
    elItems.innerHTML = html;
  }

  // Limpiar localStorage después de 60 segundos
  setTimeout(function() { localStorage.removeItem('ultimo_pedido'); }, 60000);
}