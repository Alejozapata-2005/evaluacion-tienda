document.addEventListener('DOMContentLoaded', function () {
    cargarPedidos();
});

async function cargarPedidos() {
    try {
        var response = await fetch('http://localhost:3000/api/pedidos');
        var pedidos = await response.json();
        renderizarPedidos(pedidos);
    } catch (error) {
        mostrarAlerta('Error al cargar pedidos', 'danger');
    }
}

function renderizarPedidos(pedidos) {
    var tbody = document.querySelector('#tablaPedidos tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (pedidos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No hay pedidos registrados</td></tr>';
        return;
    }
    var colores = { pendiente: 'warning', procesando: 'info', enviado: 'primary', entregado: 'success', cancelado: 'danger' };
    pedidos.forEach(function (p) {
        var badge = colores[p.estado] || 'secondary';
        var tr = document.createElement('tr');
        tr.innerHTML =
            '<td>' + p.id + '</td>' +
            '<td>' + (p.nombre_cliente || p.id_cliente) + '</td>' +
            '<td>' + p.metodo_pago + '</td>' +
            '<td>$' + parseFloat(p.total || 0).toLocaleString('es-CO') + '</td>' +
            '<td><span class="badge badge-' + badge + '">' + (p.estado || 'pendiente') + '</span></td>' +
            '<td>' + new Date(p.fecha || Date.now()).toLocaleDateString('es-CO') + '</td>' +
            '<td>' +
                '<select class="form-control form-control-sm d-inline-block w-auto mr-1" onchange="cambiarEstado(' + p.id + ', this.value)">' +
                    '<option value="pendiente"' + (p.estado === 'pendiente' ? ' selected' : '') + '>Pendiente</option>' +
                    '<option value="procesando"' + (p.estado === 'procesando' ? ' selected' : '') + '>Procesando</option>' +
                    '<option value="enviado"' + (p.estado === 'enviado' ? ' selected' : '') + '>Enviado</option>' +
                    '<option value="entregado"' + (p.estado === 'entregado' ? ' selected' : '') + '>Entregado</option>' +
                    '<option value="cancelado"' + (p.estado === 'cancelado' ? ' selected' : '') + '>Cancelado</option>' +
                '</select>' +
                '<button class="btn btn-danger btn-sm" onclick="eliminarPedido(' + p.id + ')"><i class="fas fa-trash"></i></button>' +
            '</td>';
        tbody.appendChild(tr);
    });
}

async function cambiarEstado(id, nuevoEstado) {
    try {
        var response = await fetch('http://localhost:3000/api/pedidos/' + id + '/estado', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: nuevoEstado })
        });
        if (response.ok) {
            mostrarAlerta('Estado actualizado correctamente', 'success');
        } else {
            mostrarAlerta('Error al actualizar estado', 'danger');
            cargarPedidos();
        }
    } catch (error) {
        mostrarAlerta('Error de conexion', 'danger');
        cargarPedidos();
    }
}

async function eliminarPedido(id) {
    if (!confirm('Esta seguro de eliminar este pedido?')) return;
    try {
        var response = await fetch('http://localhost:3000/api/pedidos/' + id, {
            method: 'DELETE'
        });
        if (response.ok) {
            mostrarAlerta('Pedido eliminado correctamente', 'success');
            cargarPedidos();
        } else {
            mostrarAlerta('Error al eliminar pedido', 'danger');
        }
    } catch (error) {
        mostrarAlerta('Error de conexion', 'danger');
    }
}

function mostrarAlerta(mensaje, tipo) {
    tipo = tipo || 'info';
    var alerta = document.createElement('div');
    alerta.className = 'alert alert-' + tipo + ' alert-dismissible fade show';
    alerta.style = 'position:fixed;top:20px;right:20px;z-index:9999;min-width:300px';
    alerta.innerHTML = mensaje + '<button type="button" class="close" data-dismiss="alert">&times;</button>';
    document.body.appendChild(alerta);
    setTimeout(function () { alerta.remove(); }, 3500);
}