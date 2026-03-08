// js/crear-pedido.js - Versión con productos visibles en pantalla
document.addEventListener('DOMContentLoaded', async function() {
    // Elementos del DOM
    const formPedido = document.getElementById('formulario-pedido');
    const idCliente = document.getElementById('id_cliente');
    const metodoPago = document.getElementById('metodo_pago');
    const descuentoInput = document.getElementById('descuento');
    const aumentoInput = document.getElementById('aumento');
    const totalPedido = document.getElementById('total-pedido');
    const tablaCarrito = document.getElementById('tabla-carrito').querySelector('tbody');
    
    // Arrays de datos
    let clientes = [];
    let productos = [];
    let carrito = [];
    
    
    
    // 1. Cargar clientes y productos al iniciar
    await cargarClientes();
    await cargarProductosEnPantalla();
    
    // 2. Event listeners
    descuentoInput.addEventListener('input', calcularTotal);
    aumentoInput.addEventListener('input', calcularTotal);
    
    formPedido.addEventListener('submit', async function(e) {
        e.preventDefault();
        if (!validarFormulario()) return;
        const pedidoData = prepararDatosPedido();
        await crearPedido(pedidoData);
    });
    
    // ========== FUNCIONES PRINCIPALES ==========
    
    async function cargarClientes() {
        try {
            const response = await fetch('http://localhost:3000/api/clientes');
            clientes = await response.json();
            
            idCliente.innerHTML = '<option selected>Seleccionar Cliente</option>';
            clientes.forEach(cliente => {
                const option = document.createElement('option');
                option.value = cliente.id;
                option.textContent = `${cliente.nombre} ${cliente.apellido || ''} - ${cliente.cedula || cliente.email}`;
                idCliente.appendChild(option);
            });
        } catch (error) {
            console.error('Error cargando clientes:', error);
            mostrarAlerta('Error al cargar clientes', 'danger');
        }
    }
    
    async function cargarProductosEnPantalla() {
        try {
            const response = await fetch('http://localhost:3000/api/productos');
            productos = await response.json();
            
            // Crear contenedor de productos VISIBLES
            const contenedorProductos = document.createElement('div');
            contenedorProductos.className = 'productos-disponibles mb-4 p-4 border rounded bg-light';
            contenedorProductos.innerHTML = '<h5><i class="fas fa-box"></i> Productos Disponibles</h5>';
            
            const gridProductos = document.createElement('div');
            gridProductos.className = 'row';
            
            productos.forEach(producto => {
                const col = document.createElement('div');
                col.className = 'col-md-4 col-lg-3 mb-3';
                col.innerHTML = `
                    <div class="card h-100 shadow-sm producto-card">
                        <div class="card-body d-flex flex-column">
                            <h6 class="card-title">${producto.nombre}</h6>
                            <p class="card-text text-success fw-bold fs-5">
                                $${parseInt(producto.precio).toLocaleString()}
                            </p>
                            <small class="text-muted">Stock: ${producto.stock}</small>
                            <div class="input-group mt-auto">
                                <input type="number" class="form-control form-control-sm cantidad-prod" 
                                       value="1" min="1" max="${producto.stock}">
                                <div class="input-group-append">
                                    <button class="btn btn-primary btn-sm agregar-carrito fw-bold" 
                                            data-id="${producto.id}" 
                                            data-nombre="${producto.nombre}" 
                                            data-precio="${producto.precio}">
                                        <i class="fas fa-plus"></i> Agregar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                gridProductos.appendChild(col);
            });
            
            contenedorProductos.appendChild(gridProductos);
            
            // Insertar ANTES de la tabla del carrito
            tablaCarrito.parentNode.parentNode.insertBefore(contenedorProductos, tablaCarrito.parentNode);
            
            // Event listeners para agregar productos
            document.addEventListener('click', function(e) {
                if (e.target.closest('.agregar-carrito')) {
                    const btn = e.target.closest('.agregar-carrito');
                    const cantidadInput = btn.parentNode.parentNode.querySelector('.cantidad-prod');
                    const cantidad = parseInt(cantidadInput.value) || 1;
                    
                    agregarAlCarrito({
                        id: parseInt(btn.dataset.id),
                        nombre: btn.dataset.nombre,
                        precio: parseFloat(btn.dataset.precio),
                        cantidad: cantidad
                    });
                }
            });
            
        } catch (error) {
            console.error('Error cargando productos:', error);
            mostrarAlerta('Error al cargar productos', 'danger');
        }
    }
    
    function agregarAlCarrito(productoData) {
        // Validar stock
        const productoCompleto = productos.find(p => p.id === productoData.id);
        if (productoData.cantidad > productoCompleto.stock) {
            mostrarAlerta(`Stock insuficiente. Máximo ${productoCompleto.stock}`, 'warning');
            return;
        }
        
        const productoExistente = carrito.find(item => item.id === productoData.id);
        
        if (productoExistente) {
            const nuevoTotal = productoExistente.cantidad + productoData.cantidad;
            if (nuevoTotal > productoCompleto.stock) {
                mostrarAlerta(`Stock insuficiente. Máximo ${productoCompleto.stock}`, 'warning');
                return;
            }
            productoExistente.cantidad = nuevoTotal;
        } else {
            carrito.push({
                id: productoData.id,
                nombre: productoData.nombre,
                precio: productoData.precio,
                cantidad: productoData.cantidad
            });
        }
        
        renderizarCarrito();
        calcularTotal();
        mostrarAlerta(`${productoData.nombre} x${productoData.cantidad} agregado`, 'success');
    }
    
    // Resto de funciones SIN CAMBIOS (renderizarCarrito, calcularTotal, validarFormulario, etc.)
    function renderizarCarrito() {
        tablaCarrito.innerHTML = '';
        
        carrito.forEach((item, index) => {
            const subtotal = item.precio * item.cantidad;
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.nombre}</td>
                <td>$${item.precio.toLocaleString()}</td>
                <td>
                    <input type="number" class="form-control form-control-sm cantidad-item" value="${item.cantidad}" 
                           min="1" max="10" data-index="${index}">
                </td>
                <td>$${subtotal.toLocaleString()}</td>
                <td>
                    <button class="btn btn-danger btn-sm eliminar-item" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tablaCarrito.appendChild(row);
        });
        
        // Event listeners para cantidades y eliminar
        tablaCarrito.querySelectorAll('.cantidad-item').forEach(input => {
            input.addEventListener('input', function() {
                const index = parseInt(this.dataset.index);
                carrito[index].cantidad = parseInt(this.value) || 1;
                calcularTotal();
            });
        });
        
        document.removeEventListener('click', handleEliminarClick); // Prevenir duplicados
        document.addEventListener('click', handleEliminarClick);
    }
    
    function handleEliminarClick(e) {
        if (e.target.closest('.eliminar-item')) {
            const index = parseInt(e.target.closest('.eliminar-item').dataset.index);
            carrito.splice(index, 1);
            renderizarCarrito();
            calcularTotal();
        }
    }
    
    function calcularTotal() {
        const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        const descuento = parseFloat(descuentoInput.value) || 0;
        const aumento = parseFloat(aumentoInput.value) || 0;
        const total = subtotal - descuento + aumento;
        
        totalPedido.textContent = `$${total.toLocaleString('es-CO')}`;
        return total;
    }
    
    function validarFormulario() {
        if (!idCliente.value) return mostrarAlerta('Seleccione un cliente', 'warning'), false;
        if (carrito.length === 0) return mostrarAlerta('Agregue al menos un producto', 'warning'), false;
        if (!metodoPago.value) return mostrarAlerta('Seleccione método de pago', 'warning'), false;
        return true;
    }
    
    function prepararDatosPedido() {
        const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        const descuento = parseFloat(descuentoInput.value) || 0;
        const aumento = parseFloat(aumentoInput.value) || 0;
        
        return {
            id_cliente: parseInt(idCliente.value),
            metodo_pago: metodoPago.value,
            productos: carrito.map(item => ({
                id_producto: item.id,
                cantidad: item.cantidad,
            precio: item.precio || 0
            })),
            subtotal: subtotal,
            descuento: descuento,
            aumento: aumento,
            total: subtotal - descuento + aumento,
            estado: 'pendiente'
        };
    }
    
    async function crearPedido(pedidoData) {
        try {
            const response = await fetch('http://localhost:3000/api/pedidos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(pedidoData)
            });
            
            if (response.ok) {
                mostrarAlerta('¡Pedido creado exitosamente!', 'success');
                carrito = [];
                renderizarCarrito();
                calcularTotal();
                setTimeout(() => window.location.href = 'listado-pedidos.html', 2000);
            } else {
                const error = await response.json();
                mostrarAlerta(`Error: ${error.message || 'No se pudo crear'}`, 'danger');
            }
        } catch (error) {
            mostrarAlerta('Error de conexión', 'danger');
        }
    }
    
    function mostrarAlerta(mensaje, tipo = 'info') {
        const alerta = document.createElement('div');
        alerta.className = `alert alert-${tipo} alert-dismissible fade show position-fixed`;
        alerta.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alerta.innerHTML = `${mensaje}<button type="button" class="close" data-dismiss="alert">&times;</button>`;
        document.body.appendChild(alerta);
        setTimeout(() => alerta.remove(), 5000);
    }
});
