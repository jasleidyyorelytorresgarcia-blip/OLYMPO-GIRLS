
"use strict";

// ==========================================
// OLYMPO*GIRLS - CARRITO DE COMPRAS
// ==========================================

(() => {

    const CLAVE_CUPON = "olympo_cupon";
    const COSTO_ENVIO = 12000;
    const MINIMO_ENVIO_GRATIS = 150000;

    let inventarioCarrito = [];
    let porcentajeDescuento = 0;
    let codigoCupon = "";
    let carritoOcupado = false;
    let inventarioVerificado = false;
    let actualizacionPendiente = false;

    const $ = id => document.getElementById(id);

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    document.addEventListener("DOMContentLoaded", async () => {

        if (!$("lista-carrito")) return;

        configurarCarrito();

        await cargarCarrito();

        if (inventarioVerificado && obtenerCarrito().length > 0) {
            await recuperarCupon();
        }

    });

    // ==========================================
    // CONFIGURAR EVENTOS
    // ==========================================

    function configurarCarrito() {

        $("vaciar-carrito").addEventListener(
            "click",
            vaciarCarrito
        );

        $("aplicar-cupon").addEventListener(
            "click",
            aplicarCupon
        );

        $("finalizar-compra").addEventListener(
            "click",
            finalizarCompra
        );

        $("cupon").addEventListener("keydown", evento => {

            if (evento.key === "Enter") {
                evento.preventDefault();
                aplicarCupon();
            }

        });

        $("cupon").addEventListener("input", () => {

            const codigo = $("cupon")
                .value.trim().toUpperCase();

            if (codigo !== codigoCupon) {

                limpiarCupon(false);

                mostrarEstadoCupon(
                    codigo
                        ? "Pulsa Aplicar cupón para validar el código."
                        : ""
                );

                calcularTotales();

            }

        });

    }

    // ==========================================
    // CONSULTAR API
    // ==========================================

    async function consultarAPI(ruta) {

        const respuesta = await fetch(ruta, {
            method: "GET",
            cache: "no-store",
            headers: {
                Accept: "application/json"
            }
        });

        if (!respuesta.ok) {

            const error = new Error(
                `Error del servidor: ${respuesta.status}`
            );

            error.status = respuesta.status;

            throw error;

        }

        return await respuesta.json();

    }

    // ==========================================
    // VALIDAR INVENTARIO
    // ==========================================

    function productoValidoCarrito(producto) {

        return (
            producto !== null &&
            typeof producto === "object" &&
            producto.id !== undefined &&
            producto.id !== null &&
            typeof producto.nombre === "string" &&
            producto.nombre.trim() !== "" &&
            Number.isSafeInteger(producto.precio) &&
            producto.precio >= 0 &&
            Number.isSafeInteger(producto.stock) &&
            producto.stock >= 0
        );

    }

    // ==========================================
    // CONSULTAR INVENTARIO ACTUAL
    // ==========================================

    async function sincronizarInventario() {

        const datos = await consultarAPI("/api/productos");

        if (
            !Array.isArray(datos) ||
            !datos.every(productoValidoCarrito)
        ) {
            throw new Error("Inventario incorrecto.");
        }

        inventarioCarrito = datos;

        const carrito = obtenerCarrito();

        const cantidades = new Map();

        // Agrupar productos repetidos

        carrito.forEach(item => {

            const id = String(item.id);

            if (
                !Number.isSafeInteger(item.cantidad) ||
                item.cantidad <= 0
            ) return;

            const cantidad =
                (cantidades.get(id) || 0) + item.cantidad;

            cantidades.set(
                id,
                Math.min(cantidad, Number.MAX_SAFE_INTEGER)
            );

        });

        const actualizado = [];

        cantidades.forEach((cantidad, id) => {

            const producto = inventarioCarrito.find(
                p => String(p.id) === id
            );

            if (!producto || producto.stock <= 0) return;

            actualizado.push({

                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                imagen: producto.imagen || "/assets/img/default.svg",
                stock: producto.stock,

                cantidad: Math.min(
                    cantidad,
                    producto.stock
                )

            });

        });

        const anterior = carrito.map(item => [
            String(item.id),
            item.cantidad,
            item.precio
        ]);

        const nuevo = actualizado.map(item => [
            String(item.id),
            item.cantidad,
            item.precio
        ]);

        guardarCarrito(actualizado);

        inventarioVerificado = true;

        if (
            JSON.stringify(anterior) !==
            JSON.stringify(nuevo)
        ) {

            mostrarNotificacion(
                "El carrito fue actualizado según los precios y existencias actuales."
            );

        }

        if (actualizado.length === 0) {
            limpiarCupon();
        }

    }

    // ==========================================
    // CARGAR CARRITO
    // ==========================================

    async function cargarCarrito() {

        if (carritoOcupado) {
            actualizacionPendiente = true;
            return;
        }

        carritoOcupado = true;
        inventarioVerificado = false;

        mostrarEstadoCarrito(
            "Consultando inventario..."
        );

        mostrarCarrito();

        try {

            await sincronizarInventario();

            mostrarEstadoCarrito("");

        } catch (error) {

            inventarioVerificado = false;

            mostrarEstadoCarrito(
                "No fue posible verificar el inventario. Recarga la página para continuar."
            );

            console.error("Error de inventario:", error);

        } finally {

            terminarOperacion();

        }

    }

    // ==========================================
    // GUARDAR CARRITO
    // ==========================================

    function guardarCarrito(carrito) {

        const contenido = JSON.stringify(carrito);

        const anterior = localStorage.getItem(
            CLAVE_CARRITO
        );

        // Evitar escrituras innecesarias

        if (anterior !== contenido) {

            localStorage.setItem(
                CLAVE_CARRITO,
                contenido
            );

        }

        actualizarContador();
        actualizarStockVisual();

    }

    // ==========================================
    // CONTROL DE OPERACIONES
    // ==========================================

    function terminarOperacion() {

        carritoOcupado = false;

        mostrarCarrito();

        if (actualizacionPendiente) {

            actualizacionPendiente = false;

            cargarCarrito();

        }

    }

    // ==========================================
    // MENSAJES DEL CARRITO
    // ==========================================

    function mostrarEstadoCarrito(mensaje) {

        $("estado-carrito").textContent = mensaje;

    }

    function mostrarEstadoCupon(mensaje, error = false) {

        const estado = $("estado-cupon");

        estado.textContent = mensaje;

        estado.style.color = mensaje
            ? error
                ? "#B42318"
                : "#5B0F1B"
            : "";

    }

    // ==========================================
    // CREAR ELEMENTOS HTML
    // ==========================================

    function crearElemento(etiqueta, texto, clase) {

        const elemento = document.createElement(etiqueta);

        if (texto !== undefined) {
            elemento.textContent = texto;
        }

        if (clase) {
            elemento.className = clase;
        }

        return elemento;

    }

    // ==========================================
    // MOSTRAR CARRITO
    // ==========================================

    function mostrarCarrito() {

        const carrito = obtenerCarrito();
        const lista = $("lista-carrito");

        if (!lista) return;

        lista.replaceChildren();

        lista.setAttribute(
            "aria-busy",
            String(carritoOcupado)
        );

        if (carrito.length === 0) {

            lista.appendChild(
                crearElemento(
                    "p",
                    "Tu carrito está vacío.",
                    "carrito-vacio"
                )
            );

            calcularTotales();

            return;

        }

        const fragmento = document.createDocumentFragment();

        carrito.forEach(item => {

            fragmento.appendChild(
                crearTarjetaCarrito(item)
            );

        });

        lista.appendChild(fragmento);

        calcularTotales();

        actualizarContador();

    }

    // ==========================================
    // CREAR TARJETA DEL CARRITO
    // ==========================================

    function crearTarjetaCarrito(item) {

        const tarjeta = crearElemento(
            "article",
            undefined,
            "item-carrito"
        );

        // Imagen

        const imagen = document.createElement("img");

        imagen.src = obtenerImagenProducto(item.imagen);

        imagen.alt = item.nombre || "Producto";
        imagen.loading = "lazy";

        imagen.addEventListener("error", () => {

            imagen.src = "/assets/img/default.svg";

        }, { once: true });

        // Información

        const info = crearElemento(
            "div",
            undefined,
            "info-carrito"
        );

        const nombre = crearElemento(
            "h3",
            item.nombre
        );

        const precio = crearElemento(
            "p",
            `Precio unitario: ${formatearPrecio(item.precio)}`
        );

        // Existencias

        const disponibles = Math.max(
            0,
            Number(item.stock || 0) - item.cantidad
        );

        const stock = crearElemento(
            "p",
            inventarioVerificado
                ? `Disponibles para agregar: ${disponibles}`
                : "Inventario pendiente de verificar.",
            "producto-stock"
        );

        // Controles de cantidad

        const controles = crearElemento(
            "div",
            undefined,
            "control-cantidad"
        );

        const menos = crearElemento("button", "−");
        const mas = crearElemento("button", "+");

        menos.type = "button";
        mas.type = "button";

        menos.setAttribute(
            "aria-label",
            `Disminuir cantidad de ${item.nombre}`
        );

        mas.setAttribute(
            "aria-label",
            `Aumentar cantidad de ${item.nombre}`
        );

        menos.disabled = carritoOcupado;

        mas.disabled =
            carritoOcupado ||
            !inventarioVerificado ||
            disponibles <= 0;

        menos.addEventListener("click", () => {

            cambiarCantidad(item.id, -1);

        });

        mas.addEventListener("click", () => {

            cambiarCantidad(item.id, 1);

        });

        const cantidad = crearElemento(
            "strong",
            item.cantidad
        );

        cantidad.setAttribute(
            "aria-label",
            `Cantidad: ${item.cantidad}`
        );

        controles.append(
            menos,
            cantidad,
            mas
        );

        // Subtotal individual

        const totalProducto = crearElemento(
            "strong",
            formatearPrecio(
                item.precio * item.cantidad
            )
        );

        // Eliminar producto

        const eliminar = crearElemento(
            "button",
            "Eliminar",
            "btn-eliminar"
        );

        eliminar.type = "button";

        eliminar.disabled = carritoOcupado;

        eliminar.setAttribute(
            "aria-label",
            `Eliminar ${item.nombre} del carrito`
        );

        eliminar.addEventListener("click", () => {

            eliminarProducto(item.id);

        });

        info.append(
            nombre,
            precio,
            stock,
            controles,
            totalProducto,
            eliminar
        );

        tarjeta.append(
            imagen,
            info
        );

        return tarjeta;

    }

    // ==========================================
    // CAMBIAR CANTIDAD
    // ==========================================

    async function cambiarCantidad(id, cambio) {

        if (carritoOcupado) return;

        if (cambio !== 1 && cambio !== -1) return;

        carritoOcupado = true;

        mostrarCarrito();

        try {

            if (cambio === 1) {

                if (!inventarioVerificado) return;

                await agregarAlCarrito({ id });

                await sincronizarInventario();

            } else {

                const carrito = obtenerCarrito();

                const item = carrito.find(
                    p => String(p.id) === String(id)
                );

                if (!item) return;

                item.cantidad--;

                guardarCarrito(
                    carrito.filter(p => p.cantidad > 0)
                );

            }

            if (obtenerCarrito().length === 0) {
                limpiarCupon();
            }

        } catch (error) {

            inventarioVerificado = false;

            mostrarEstadoCarrito(
                "No fue posible verificar la operación. Recarga la página."
            );

            mostrarNotificacion(
                "No se pudo completar la actualización."
            );

            console.error(error);

        } finally {

            terminarOperacion();

        }

    }

    // ==========================================
    // ELIMINAR PRODUCTO
    // ==========================================

    function eliminarProducto(id) {

        if (carritoOcupado) return;

        try {

            const carrito = obtenerCarrito().filter(
                item => String(item.id) !== String(id)
            );

            guardarCarrito(carrito);

            if (carrito.length === 0) {
                limpiarCupon();
            }

            mostrarCarrito();

            mostrarNotificacion(
                "Producto eliminado del carrito."
            );

        } catch (error) {

            mostrarNotificacion(
                "No fue posible eliminar el producto."
            );

            console.error(error);

        }

    }

    // ==========================================
    // VACIAR CARRITO
    // ==========================================

    function vaciarCarrito() {

        if (carritoOcupado) return;

        if (obtenerCarrito().length === 0) return;

        const confirmar = window.confirm(
            "¿Deseas eliminar todos los productos de tu carrito?"
        );

        if (!confirmar) return;

        try {

            guardarCarrito([]);

            limpiarCupon();

            mostrarCarrito();

            mostrarNotificacion(
                "Tu carrito ha sido vaciado."
            );

        } catch (error) {

            mostrarNotificacion(
                "No fue posible vaciar el carrito."
            );

            console.error(error);

        }

    }

    // ==========================================
    // LIMPIAR CUPÓN
    // ==========================================

    function limpiarCupon(limpiarCampo = true) {

        porcentajeDescuento = 0;
        codigoCupon = "";

        try {

            sessionStorage.removeItem(CLAVE_CUPON);

        } catch (error) {

            console.error(
                "Error al limpiar el cupón:",
                error
            );

        }

        if (limpiarCampo) {

            $("cupon").value = "";

            mostrarEstadoCupon("");

        }

    }

    // ==========================================
    // CONSULTAR CUPÓN
    // ==========================================

    async function validarCuponServidor(codigo) {

        const datos = await consultarAPI(
            `/api/cupones/${encodeURIComponent(codigo)}`
        );

        if (
            !datos ||
            typeof datos.codigo !== "string" ||
            datos.codigo.trim().toUpperCase() !== codigo ||
            typeof datos.descuento !== "number" ||
            !Number.isFinite(datos.descuento) ||
            datos.descuento < 0 ||
            datos.descuento > 100
        ) {

            throw new Error(
                "Respuesta de cupón incorrecta."
            );

        }

        return datos;

    }

    // ==========================================
    // APLICAR CUPÓN
    // ==========================================

    async function aplicarCupon() {

        if (carritoOcupado) return;

        if (!inventarioVerificado) return;

        if (obtenerCarrito().length === 0) {

            mostrarEstadoCupon(
                "Agrega productos antes de aplicar un cupón.",
                true
            );

            return;

        }

        const codigo = $("cupon")
            .value.trim().toUpperCase();

        limpiarCupon(false);

        if (!codigo) {

            mostrarEstadoCupon(
                "Ingresa un código promocional.",
                true
            );

            calcularTotales();

            return;

        }

        if (!/^[A-Z0-9_-]{1,30}$/.test(codigo)) {

            mostrarEstadoCupon(
                "El formato del cupón no es válido.",
                true
            );

            calcularTotales();

            return;

        }

        carritoOcupado = true;

        mostrarEstadoCupon(
            "Validando cupón..."
        );

        mostrarCarrito();

        try {

            const datos = await validarCuponServidor(codigo);

            if (obtenerCarrito().length === 0) {

                limpiarCupon();

                return;

            }

            sessionStorage.setItem(
                CLAVE_CUPON,
                datos.codigo
            );

            porcentajeDescuento = datos.descuento;
            codigoCupon = datos.codigo;

            $("cupon").value = codigoCupon;

            mostrarEstadoCupon(
                `Cupón aplicado: ${porcentajeDescuento}% de descuento.`
            );

            mostrarNotificacion(
                "Descuento aplicado correctamente."
            );

        } catch (error) {

            limpiarCupon(false);

            mostrarEstadoCupon(
                error.status === 404
                    ? "El cupón no es válido o no está disponible."
                    : "No fue posible validar el cupón. Intenta nuevamente.",
                true
            );

            console.error("Error del cupón:", error);

        } finally {

            terminarOperacion();

        }

    }

    // ==========================================
    // RECUPERAR CUPÓN GUARDADO
    // ==========================================

    async function recuperarCupon() {

        try {

            const codigo = sessionStorage.getItem(
                CLAVE_CUPON
            );

            if (!codigo) return;

            $("cupon").value = codigo;

            await aplicarCupon();

        } catch (error) {

            limpiarCupon();

            console.error(
                "Error al recuperar el cupón:",
                error
            );

        }

    }

    // ==========================================
    // CALCULAR TOTALES
    // ==========================================

    function calcularTotales() {

        const carrito = obtenerCarrito();

        const subtotal = carrito.reduce(
            (acumulado, item) =>
                acumulado +
                Number(item.precio) * item.cantidad,
            0
        );

        const descuento = Math.round(
            subtotal * (porcentajeDescuento / 100)
        );

        const envio =
            subtotal === 0 ||
            subtotal >= MINIMO_ENVIO_GRATIS
                ? 0
                : COSTO_ENVIO;

        const total = subtotal - descuento + envio;

        const totalesValidos = [
            subtotal,
            descuento,
            envio,
            total
        ].every(valor =>
            Number.isSafeInteger(valor) &&
            valor >= 0
        );

        $("subtotal").textContent = totalesValidos
            ? formatearPrecio(subtotal)
            : "—";

        $("descuento").textContent = totalesValidos
            ? formatearPrecio(descuento)
            : "—";

        $("envio").textContent = totalesValidos
            ? formatearPrecio(envio)
            : "—";

        $("total").textContent = totalesValidos
            ? formatearPrecio(total)
            : "—";

        const carritoVacio = carrito.length === 0;

        $("finalizar-compra").disabled =
            carritoVacio ||
            carritoOcupado ||
            !inventarioVerificado ||
            !totalesValidos;

        $("vaciar-carrito").disabled =
            carritoVacio ||
            carritoOcupado;

        $("aplicar-cupon").disabled =
            carritoVacio ||
            carritoOcupado ||
            !inventarioVerificado;

        $("cupon").disabled =
            carritoVacio ||
            carritoOcupado;

        return {
            subtotal,
            descuento,
            envio,
            total,
            valido: totalesValidos
        };

    }

    // ==========================================
    // FINALIZAR COMPRA
    // ==========================================

    async function finalizarCompra() {

        if (
            carritoOcupado ||
            !inventarioVerificado ||
            obtenerCarrito().length === 0
        ) return;

        carritoOcupado = true;

        mostrarCarrito();

        let redirigiendo = false;

        try {

            // Verificar nuevamente el inventario

            await sincronizarInventario();

            if (obtenerCarrito().length === 0) {

                mostrarEstadoCarrito(
                    "No hay productos disponibles para comprar."
                );

                return;

            }

            // Verificar nuevamente el cupón

            if (codigoCupon) {

                try {

                    const datos = await validarCuponServidor(
                        codigoCupon
                    );

                    if (
                        datos.descuento !== porcentajeDescuento
                    ) {

                        porcentajeDescuento = datos.descuento;

                        mostrarEstadoCupon(
                            "El descuento cambió. Revisa el nuevo total."
                        );

                        return;

                    }

                } catch (error) {

                    limpiarCupon(false);

                    mostrarEstadoCupon(
                        "No fue posible verificar el cupón. Revisa el total antes de continuar.",
                        true
                    );

                    return;

                }

            }

            const totales = calcularTotales();

            if (!totales.valido) {

                mostrarEstadoCarrito(
                    "Los valores del pedido no son válidos."
                );

                return;

            }

            sessionStorage.setItem(
                CLAVE_CUPON,
                codigoCupon
            );

            redirigiendo = true;

            window.location.href =
                "/pages/checkout.html";

        } catch (error) {

            inventarioVerificado = false;

            mostrarEstadoCarrito(
                "No fue posible verificar el pedido. Recarga la página."
            );

            console.error(error);

        } finally {

            if (!redirigiendo) {
                terminarOperacion();
            }

        }

    }

    // ==========================================
    // SINCRONIZAR ENTRE PESTAÑAS
    // ==========================================

    window.addEventListener("storage", evento => {

        if (!$("lista-carrito")) return;

        if (
            evento.key === CLAVE_CARRITO ||
            evento.key === null
        ) {

            cargarCarrito();

        }

    });

    // ==========================================
    // ACTUALIZAR AL REGRESAR A LA PÁGINA
    // ==========================================

    window.addEventListener("pageshow", async evento => {

        if (!evento.persisted) return;

        if (!$("lista-carrito")) return;

        carritoOcupado = false;

        limpiarCupon(false);

        await cargarCarrito();

        if (
            inventarioVerificado &&
            obtenerCarrito().length > 0
        ) {

            const codigo = $("cupon").value.trim();

            if (codigo) {
                await aplicarCupon();
            }

        }

    });

})();

// ==========================================
// FIN DEL ARCHIVO CARRITO.JS
// OLYMPO*GIRLS
// ==========================================
