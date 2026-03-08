/* ==========================================================
   checkout.js  -  Procesa el pedido y lo guarda en la BD
   IDs del HTML:
     form:        form-checkout
     nombres:     nombres-checkout
     apellidos:   apellidos-checkout
     email:       email-checkout
     celular:     celular-checkout
     direccion:   direccion-checkout
     resumen:     detalle-productos-checkout
     total:       total-checkout
     radios pago: name="metodo-pago"  values: contra-entrega | pse | transferencia
   ========================================================== */

var API_URL = 'http://localhost:3000/api';
var DOMICILIO = 5000;

/* ---- helpers ---- */
function obtenerCarrito() {
  return JSON.parse(localStorage.getItem('carrito')) || [];
}
function calcularSubtotal() {
  return obtenerCarrito().reduce(function(s, i) { return s + i.precio * i.cantidad; }, 0);
}
function limpiarCarrito() {
  localStorage.removeItem('carrito');
  var s = document.querySelector('.contar-pro');
  if (s) s.textContent = '0';
}
function actualizarBadge() {
  var t = obtenerCarrito().reduce(function(s, i) { return s + i.cantidad; }, 0);
  var s = document.querySelector('.contar-pro');
  if (s) s.textContent = t;
}

/* ---- resumen lateral ---- */
function mostrarResumen() {
  var carrito  = obtenerCarrito();
  var detalle  = document.getElementById('detalle-productos-checkout');
  var totalEl  = document.getElementById('total-checkout');
  if (!detalle) return;

  if (!carrito.length) {
    detalle.innerHTML = '<p class="text-danger text-center">Tu carrito esta vacio.<br><a href="index.html">Ver productos</a></p>';
    if (totalEl) totalEl.textContent = '$0.00';
    return;
  }

  var html = '';
  carrito.forEach(function(item) {
    html += '<div class="d-flex justify-content-between mb-1">' +
      '<span>' + item.nombre + ' <small class="text-muted">x' + item.cantidad + '</small></span>' +
      '<strong>$' + (item.precio * item.cantidad).toLocaleString('es-CO') + '</strong>' +
      '</div>';
  });
  html += '<hr style="margin:8px 0">';
  html += '<div class="d-flex justify-content-between"><span>Subtotal:</span><strong>$' + calcularSubtotal().toLocaleString('es-CO') + '</strong></div>';
  html += '<div class="d-flex justify-content-between"><span>Domicilio:</span><strong>$' + DOMICILIO.toLocaleString('es-CO') + '</strong></div>';
  detalle.innerHTML = html;

  if (totalEl) {
    totalEl.textContent = '$' + (calcularSubtotal() + DOMICILIO).toLocaleString('es-CO');
  }
}

/* ---- metodo de pago ---- */
function obtenerMetodoPago() {
  var radio = document.querySelector('input[name="metodo-pago"]:checked');
  if (radio) return radio.value;
  var primero = document.querySelector('input[name="metodo-pago"]');
  return primero ? primero.value : 'contra-entrega';
}

/* ---- API: crear o recuperar cliente ---- */
async function crearOObtenerCliente(datos) {
  var res = await fetch(API_URL + '/clientes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });

  if (res.status === 201) {
    var d = await res.json();
    return d.id;
  }

  if (res.status === 409) {
    var lista = await fetch(API_URL + '/clientes').then(function(r) { return r.json(); });
    var existe = lista.find(function(c) {
      return (c.email || '').toLowerCase() === datos.email.toLowerCase();
    });
    if (existe) return existe.id || existe.id_cliente;
    throw new Error('Email ya registrado, no se pudo recuperar el cliente.');
  }

  var e = await res.json().catch(function() { return {}; });
  throw new Error(e.message || 'Error al registrar cliente (status ' + res.status + ')');
}

/* ---- API: crear pedido ---- */
async function crearPedido(id_cliente, carrito, metodo_pago) {
  var body = {
    id_cliente:  id_cliente,
    descuento:   0,
    aumento:     DOMICILIO,
    subtotal:    calcularSubtotal(),
    metodo_pago: metodo_pago,
    productos:   carrito.map(function(item) {
      return {
        id_producto: item.id,
        cantidad:    item.cantidad,
        precio:      item.precio
      };
    })
  };

  var res = await fetch(API_URL + '/pedidos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  var data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al crear pedido (status ' + res.status + ')');
  return data;  // { message: '...', id: idPedido }
}

/* ---- submit del formulario ---- */
function inicializarForm() {
  var form = document.getElementById('form-checkout');
  if (!form) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    var htmlOrig = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = 'Procesando...'; }

    var nombre    = (document.getElementById('nombres-checkout')   || {value: ''}).value.trim();
    var apellido  = (document.getElementById('apellidos-checkout') || {value: ''}).value.trim();
    var email     = (document.getElementById('email-checkout')     || {value: ''}).value.trim();
    var celular   = (document.getElementById('celular-checkout')   || {value: ''}).value.trim();
    var direccion = (document.getElementById('direccion-checkout') || {value: ''}).value.trim();
    var metodo    = obtenerMetodoPago();
    var carrito   = obtenerCarrito();

    if (!nombre || !apellido || !email || !celular || !direccion) {
      alert('Completa todos los campos obligatorios.');
      if (btn) { btn.disabled = false; btn.innerHTML = htmlOrig; }
      return;
    }
    if (!carrito.length) {
      alert('Tu carrito esta vacio.');
      if (btn) { btn.disabled = false; btn.innerHTML = htmlOrig; }
      return;
    }

    try {
      /* 1. Cliente */
      var id_cliente = await crearOObtenerCliente({
        nombre:    nombre,
        apellido:  apellido,
        email:     email,
        celular:   celular,
        direccion: direccion
      });

      /* 2. Pedido */
      var pedido = await crearPedido(id_cliente, carrito, metodo);

      /* 3. Guardar para thankyou */
      localStorage.setItem('ultimo_pedido', JSON.stringify({
        id:          pedido.id,
        nombre:      nombre + ' ' + apellido,
        email:       email,
        metodo_pago: metodo,
        subtotal:    calcularSubtotal(),
        domicilio:   DOMICILIO,
        total:       calcularSubtotal() + DOMICILIO,
        items:       carrito
      }));

      /* 4. Limpiar y redirigir */
      limpiarCarrito();
      window.location.href = 'thankyou.html';

    } catch (err) {
      alert('No se pudo completar el pedido:\n' + err.message);
      if (btn) { btn.disabled = false; btn.innerHTML = htmlOrig; }
    }
  });
}

/* ---- init ---- */
document.addEventListener('DOMContentLoaded', function() {
  actualizarBadge();
  mostrarResumen();
  inicializarForm();
});