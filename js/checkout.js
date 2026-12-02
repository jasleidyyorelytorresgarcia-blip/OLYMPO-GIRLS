
"use strict";

// ==========================================
// OLYMPO*GIRLS
// CONFIRMACIÓN DE COMPRA
// ==========================================

(() => {

    const CLAVE_CUPON = "olympo_cupon";
    const CLAVE_SOLICITUD = "olympo_solicitud_compra";

    const COSTO_ENVIO = 12000;
    const MINIMO_ENVIO_GRATIS = 150000;

    const METODOS_PAGO = [
        "Contraentrega simulada",
        "Transferencia simulada",
        "Tarjeta simulada"
    ];

    let productosCompra = [];
    let cuponCompra = "";
    let porcentajeDescuento = 0;
    let solicitudCompra = "";
    let enviandoPedido = false;
    let compraPreparada = false;
    let pedidoConfirmado = false;
    let solicitudPendiente = null;

    const $ = id => document.getElementById(id);

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    document.addEventListener("DOMContentLoaded", async () => {

        const formulario = $("formulario-pedido");

        if (!formulario) return;

        formulario.addEventListener(
            "submit",
            confirmarPedido
        );

        await prepararCompra();

        await cargarDatosUsuario();

    });

    // ==========================================
    // CONSULTAR API
    // ==========================================

    async function consultarAPI(ruta, opciones = {}) {

        const respuesta = await fetch(ruta, {

            cache: "no-store",

            credentials: "same-origin",

            ...opciones,

            headers: {
                Accept: "application/json",
                ...opciones.headers
            }

        });

        let datos;

        try {

            datos = await respuesta.json();

        } catch {

            throw new Error(
                "El servidor devolvió una respuesta incorrecta."
            );

        }

        if (!respuesta.ok) {

            const error = new Error(
                datos?.mensaje ||
                `Error del servidor: ${respuesta.status}`
            );

            error.status = respuesta.status;

            throw error;

        }

        return datos;

    }

    // ==========================================
    // GENERAR IDENTIFICADOR DE COMPRA
    // COMPATIBLE CON COMPUTADOR Y CELULAR
    // ==========================================

    function generarSolicitudId() {

        if (
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
        ) {

            return window.crypto.randomUUID();

        }

        if (
            window.crypto &&
            typeof window.crypto.getRandomValues === "function"
        ) {

            const bytes = new Uint8Array(16);

            window.crypto.getRandomValues(bytes);

            return "OLY-" + Array.from(bytes)
                .map(byte =>
                    byte.toString(16).padStart(2, "0")
                )
                .join("");

        }

        throw new Error(
            "El navegador no permite generar un identificador seguro."
        );

    }

    // ==========================================
    // VALIDAR PRODUCTOS
    // ==========================================

    function productoValido(producto) {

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
    // MOSTRAR ESTADO DEL PEDIDO
    // ==========================================

    function mostrarEstado(mensaje, error = false) {

        const estado = $("estado-pedido");

        estado.textContent = mensaje;

        estado.style.color = mensaje
            ? error
                ? "#B42318"
                : "#5B0F1B"
            : "";

    }

    // ==========================================
    // CONTROLAR BOTÓN DE CONFIRMACIÓN
    // ==========================================

    function actualizarBoton() {

        const boton = $("confirmar-pedido");

        boton.disabled =
            enviandoPedido ||
            pedidoConfirmado ||
            !compraPreparada ||
            productosCompra.length === 0;

        boton.textContent = enviandoPedido
            ? "Procesando pedido..."
            : pedidoConfirmado
                ? "Pedido confirmado"
                : "Confirmar pedido";

        boton.setAttribute(
            "aria-busy",
            String(enviandoPedido)
        );

    }

    // ==========================================
    // BLOQUEAR CAMPOS DURANTE EL ENVÍO
    // ==========================================

    function bloquearFormulario(bloquear) {

        $("formulario-pedido")
            .querySelectorAll("input, select, textarea")
            .forEach(campo => {

                campo.disabled = bloquear;

            });

    }

    // ==========================================
    // CARGAR DATOS DEL USUARIO
    // ==========================================

    async function cargarDatosUsuario() {

        try {

            const datos = await consultarAPI(
                "/api/usuarios/sesion"
            );

            if (
                !datos.autenticado ||
                !datos.usuario ||
                enviandoPedido ||
                pedidoConfirmado ||
                solicitudPendiente
            ) return;

            if (!$("nombre").value.trim()) {

                $("nombre").value =
                    datos.usuario.nombre || "";

            }

            if (!$("correo").value.trim()) {

                $("correo").value =
                    datos.usuario.correo || "";

            }

        } catch (error) {

            console.warn(
                "No fue posible consultar la sesión:",
                error
            );

        }

    }

    // ==========================================
    // CONSULTAR INVENTARIO
    // ==========================================

    async function consultarInventarioCompra() {

        const carrito = obtenerCarrito();

        if (!carrito.length) {

            throw new Error(
                "Tu carrito está vacío."
            );

        }

        const inventario = await consultarAPI(
            "/api/productos"
        );

        if (!Array.isArray(inventario)) {

            throw new Error(
                "El inventario no tiene un formato válido."
            );

        }

        const cantidades = new Map();

        // Agrupar productos repetidos

        carrito.forEach(item => {

            if (
                !Number.isSafeInteger(item.cantidad) ||
                item.cantidad <= 0
            ) {

                throw new Error(
                    "El carrito contiene cantidades incorrectas."
                );

            }

            const id = String(item.id);

            const cantidad =
                (cantidades.get(id) || 0) + item.cantidad;

            if (
                !Number.isSafeInteger(cantidad) ||
                cantidad > 10000
            ) {

                throw new Error(
                    "La cantidad solicitada supera el límite permitido."
                );

            }

            cantidades.set(id, cantidad);

        });

        if (cantidades.size > 100) {

            throw new Error(
                "El pedido supera el límite de productos diferentes."
            );

        }

        const productos = [];

        cantidades.forEach((cantidad, id) => {

            const producto = inventario.find(
                p => String(p.id) === id
            );

            if (!productoValido(producto)) {

                throw new Error(
                    "Un producto ya no está disponible. Regresa al carrito."
                );

            }

            if (producto.stock < cantidad) {

                throw new Error(
                    `No hay suficientes unidades de ${producto.nombre}. Regresa al carrito.`
                );

            }

            productos.push({

                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                imagen: producto.imagen,
                stock: producto.stock,
                cantidad

            });

        });

        return productos;

    }

    // ==========================================
    // VALIDAR CUPÓN
    // ==========================================

    async function consultarCuponCompra(codigo) {

        if (!codigo) return 0;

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
                "El cupón no es válido. Regresa al carrito."
            );

        }

        return datos.descuento;

    }

    // ==========================================
    // CALCULAR TOTALES
    // ==========================================

    function calcularTotalesCompra(
        productos = productosCompra,
        porcentaje = porcentajeDescuento
    ) {

        const subtotal = productos.reduce(
            (acumulado, producto) => {

                const importe =
                    producto.precio * producto.cantidad;

                if (!Number.isSafeInteger(importe)) {

                    throw new Error(
                        "El importe del producto no es válido."
                    );

                }

                return acumulado + importe;

            },
            0
        );

        const descuento = Math.round(
            subtotal * (porcentaje / 100)
        );

        const envio =
            subtotal === 0 ||
            subtotal >= MINIMO_ENVIO_GRATIS
                ? 0
                : COSTO_ENVIO;

        const total = subtotal - descuento + envio;

        const valores = [
            subtotal,
            descuento,
            envio,
            total
        ];

        if (!valores.every(valor =>
            Number.isSafeInteger(valor) &&
            valor >= 0
        )) {

            throw new Error(
                "Los valores del pedido no son válidos."
            );

        }

        return {
            subtotal,
            descuento,
            envio,
            total
        };

    }

    // ==========================================
    // MOSTRAR RESUMEN DEL PEDIDO
    // ==========================================

    function mostrarResumen() {

        const resumen = $("resumen-checkout");

        resumen.replaceChildren();

        if (productosCompra.length === 0) {

            resumen.textContent =
                "No hay productos para comprar.";

        }

        productosCompra.forEach(producto => {

            const linea = document.createElement("div");

            linea.className = "linea-resumen";

            const nombre = document.createElement("span");

            nombre.textContent =
                `${producto.nombre} × ${producto.cantidad}`;

            const importe = document.createElement("strong");

            importe.textContent = formatearPrecio(
                producto.precio * producto.cantidad
            );

            linea.append(nombre, importe);

            resumen.appendChild(linea);

        });

        if (cuponCompra) {

            const mensaje = document.createElement("p");

            mensaje.textContent =
                `Cupón: ${cuponCompra} (${porcentajeDescuento}%)`;

            resumen.appendChild(mensaje);

        }

        const totales = calcularTotalesCompra();

        $("checkout-subtotal").textContent =
            formatearPrecio(totales.subtotal);

        $("checkout-descuento").textContent =
            formatearPrecio(totales.descuento);

        $("checkout-envio").textContent =
            totales.envio === 0 &&
            productosCompra.length > 0
                ? "Gratis"
                : formatearPrecio(totales.envio);

        $("checkout-total").textContent =
            formatearPrecio(totales.total);

    }

    // ==========================================
    // RECUPERAR SOLICITUD PENDIENTE
    // ==========================================

    function recuperarSolicitud() {

        const texto = sessionStorage.getItem(
            CLAVE_SOLICITUD
        );

        if (!texto) return null;

        let datos;

        try {

            datos = JSON.parse(texto);

        } catch {

            throw new Error(
                "No fue posible recuperar la solicitud anterior."
            );

        }

        if (
            !datos ||
            typeof datos.solicitudId !== "string" ||
            !datos.solicitudId ||
            !Array.isArray(datos.productos) ||
            datos.productos.length === 0 ||
            !datos.cliente ||
            !METODOS_PAGO.includes(datos.metodoPago)
        ) {

            throw new Error(
                "La solicitud pendiente no tiene un formato válido."
            );

        }

        return datos;

    }

    // ==========================================
    // PREPARAR COMPRA
    // ==========================================

    async function prepararCompra() {

        compraPreparada = false;

        actualizarBoton();

        mostrarEstado(
            "Verificando productos y existencias..."
        );

        try {

            solicitudPendiente = recuperarSolicitud();

            // Si hubo un fallo después de enviar un pedido,
            // recuperar la misma solicitud para evitar duplicados.

            if (solicitudPendiente) {

                solicitudCompra =
                    solicitudPendiente.solicitudId;

                await recuperarPedidoPendiente();

                return;

            }

            productosCompra =
                await consultarInventarioCompra();

            cuponCompra = (
                sessionStorage.getItem(CLAVE_CUPON) || ""
            ).trim().toUpperCase();

            porcentajeDescuento =
                await consultarCuponCompra(cuponCompra);

            solicitudCompra = generarSolicitudId();

            mostrarResumen();

            compraPreparada = true;

            mostrarEstado("");

        } catch (error) {

            compraPreparada = false;

            mostrarEstado(
                error.message ||
                "No fue posible preparar tu compra.",
                true
            );

            console.error(
                "Error al preparar compra:",
                error
            );

        } finally {

            actualizarBoton();

        }

    }

    // ==========================================
    // VALIDAR DATOS DEL CLIENTE
    // ==========================================

    function obtenerDatosCliente(formulario) {

        const datos = Object.fromEntries(
            new FormData(formulario)
        );

        const cliente = {

            nombre: String(datos.nombre || "").trim(),

            correo: String(datos.correo || "")
                .trim()
                .toLowerCase(),

            telefono: String(datos.telefono || "").trim(),

            direccion: String(datos.direccion || "").trim(),

            ciudad: String(datos.ciudad || "").trim()

        };

        if (
            cliente.nombre.length < 3 ||
            cliente.nombre.length > 100
        ) {

            throw new Error(
                "Ingresa un nombre completo válido."
            );

        }

        const correoValido =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                .test(cliente.correo);

        if (
            !correoValido ||
            cliente.correo.length > 200
        ) {

            throw new Error(
                "Ingresa un correo electrónico válido."
            );

        }

        const telefonoLimpio = cliente.telefono.replace(
            /[\s()+-]/g,
            ""
        );

        if (!/^\d{7,15}$/.test(telefonoLimpio)) {

            throw new Error(
                "Ingresa un número de teléfono válido."
            );

        }

        if (
            !cliente.direccion ||
            cliente.direccion.length > 200
        ) {

            throw new Error(
                "Ingresa una dirección de entrega válida."
            );

        }

        if (
            !cliente.ciudad ||
            cliente.ciudad.length > 100
        ) {

            throw new Error(
                "Ingresa una ciudad o municipio válido."
            );

        }

        if (!METODOS_PAGO.includes(datos.metodoPago)) {

            throw new Error(
                "Selecciona un método de pago válido."
            );

        }

        if (!$("aceptar-pedido").checked) {

            throw new Error(
                "Debes confirmar los datos y aceptar la compra simulada."
            );

        }

        return {

            cliente,
            metodoPago: datos.metodoPago

        };

    }

    // ==========================================
    // COMPARAR PRODUCTOS Y PRECIOS
    // ==========================================

    function firmaProductos(productos) {

        return JSON.stringify(

            productos.map(producto => [

                String(producto.id),
                producto.cantidad,
                producto.precio

            ]).sort((a, b) =>
                a[0].localeCompare(b[0])
            )

        );

    }

    // ==========================================
    // CONFIRMAR PEDIDO
    // ==========================================

    async function confirmarPedido(evento) {

        evento.preventDefault();

        if (
            enviandoPedido ||
            pedidoConfirmado ||
            !compraPreparada ||
            solicitudPendiente ||
            productosCompra.length === 0
        ) return;

        const formulario = evento.currentTarget;

        if (!formulario.reportValidity()) return;

        let datosCliente;

        try {

            datosCliente =
                obtenerDatosCliente(formulario);

        } catch (error) {

            mostrarEstado(error.message, true);

            return;

        }

        enviandoPedido = true;

        actualizarBoton();

        bloquearFormulario(true);

        mostrarEstado(
            "Verificando tu pedido..."
        );

        try {

            // Consultar nuevamente el inventario

            const productosActualizados =
                await consultarInventarioCompra();

            const codigoActual = (
                sessionStorage.getItem(CLAVE_CUPON) || ""
            ).trim().toUpperCase();

            const descuentoActual =
                await consultarCuponCompra(codigoActual);

            // Si cambiaron los precios, cantidades o descuentos,
            // mostrar el nuevo total antes de enviar el pedido.

            const huboCambios =

                firmaProductos(productosCompra) !==
                firmaProductos(productosActualizados) ||

                codigoActual !== cuponCompra ||

                descuentoActual !== porcentajeDescuento;

            productosCompra = productosActualizados;

            cuponCompra = codigoActual;

            porcentajeDescuento = descuentoActual;

            mostrarResumen();

            if (huboCambios) {

                mostrarEstado(
                    "El pedido fue actualizado. Revisa el nuevo total y confirma nuevamente."
                );

                return;

            }

            const solicitud = {

                solicitudId: solicitudCompra,

                productos: productosCompra.map(p => ({

                    id: p.id,
                    cantidad: p.cantidad

                })),

                cliente: datosCliente.cliente,

                metodoPago: datosCliente.metodoPago,

                cupon: cuponCompra

            };

            // Guardar la solicitud antes de enviarla.
            // Si se pierde la conexión, se conserva su identificador.

            sessionStorage.setItem(
                CLAVE_SOLICITUD,
                JSON.stringify(solicitud)
            );

            solicitudPendiente = solicitud;

            await enviarPedido(solicitud);

        } catch (error) {

            gestionarErrorPedido(error);

        } finally {

            enviandoPedido = false;

            if (!pedidoConfirmado) {

                bloquearFormulario(
                    Boolean(solicitudPendiente)
                );

            }

            actualizarBoton();

        }

    }

    // ==========================================
    // ENVIAR PEDIDO AL SERVIDOR
    // ==========================================

    async function enviarPedido(solicitud) {

        mostrarEstado(
            "Registrando tu pedido..."
        );

        const resultado = await consultarAPI(
            "/api/pedidos",
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(solicitud)

            }
        );

        if (
            !resultado ||
            !resultado.pedido ||
            typeof resultado.pedido.id !== "string" ||
            !resultado.pedido.id ||
            !Number.isSafeInteger(resultado.pedido.total) ||
            resultado.pedido.total < 0
        ) {

            throw new Error(
                "No fue posible verificar la confirmación del pedido."
            );

        }

        mostrarConfirmacion(
            resultado.pedido,
            solicitud
        );

    }

    // ==========================================
    // RECUPERAR PEDIDO PENDIENTE
    // ==========================================

    async function recuperarPedidoPendiente() {

        if (!solicitudPendiente) return;

        enviandoPedido = true;

        bloquearFormulario(true);

        actualizarBoton();

        try {

            mostrarEstado(
                "Verificando la solicitud de compra anterior..."
            );

            await enviarPedido(solicitudPendiente);

        } catch (error) {

            gestionarErrorPedido(error);

        } finally {

            enviandoPedido = false;

            if (!pedidoConfirmado) {

                bloquearFormulario(
                    Boolean(solicitudPendiente)
                );

            }

            actualizarBoton();

        }

    }

    // ==========================================
    // GESTIONAR ERRORES DEL PEDIDO
    // ==========================================

    function gestionarErrorPedido(error) {

        compraPreparada = false;

        if (
            solicitudPendiente &&
            [400, 404, 422].includes(error.status)
        ) {

            try {

                sessionStorage.removeItem(
                    CLAVE_SOLICITUD
                );

                solicitudPendiente = null;

            } catch (errorStorage) {

                console.error(errorStorage);

            }

            mostrarEstado(

                `${error.message} Regresa al carrito y revisa el pedido.`,

                true

            );

        } else if (solicitudPendiente) {

            // No generar otro identificador cuando
            // el resultado del envío es incierto.

            mostrarEstado(

                "No fue posible verificar el resultado de la compra. Recarga esta misma pestaña para recuperar la solicitud sin crear otro pedido.",

                true

            );

        } else {

            mostrarEstado(

                error.message ||
                "No fue posible confirmar tu pedido.",

                true

            );

        }

        console.error(
            "Error del pedido:",
            error
        );

    }

    // ==========================================
    // LIMPIAR PRODUCTOS COMPRADOS
    // ==========================================

    function limpiarProductosComprados(solicitud) {

        const cantidadesCompradas = new Map(

            solicitud.productos.map(p => [

                String(p.id),
                p.cantidad

            ])

        );

        const carritoActual = obtenerCarrito();

        const carritoRestante = carritoActual.map(item => {

            const id = String(item.id);

            const pendiente =
                cantidadesCompradas.get(id) || 0;

            const descontar = Math.min(
                item.cantidad,
                pendiente
            );

            cantidadesCompradas.set(
                id,
                pendiente - descontar
            );

            return {

                ...item,

                cantidad: item.cantidad - descontar

            };

        }).filter(item => item.cantidad > 0);

        if (carritoRestante.length === 0) {

            localStorage.removeItem(CLAVE_CARRITO);

        } else {

            localStorage.setItem(

                CLAVE_CARRITO,

                JSON.stringify(carritoRestante)

            );

        }

    }

    // ==========================================
    // MOSTRAR CONFIRMACIÓN EXITOSA
    // ==========================================

    function mostrarConfirmacion(pedido, solicitud) {

        pedidoConfirmado = true;
        compraPreparada = false;
        productosCompra = [];

        const confirmacion = $("confirmacion-pedido");

        $("numero-pedido").textContent =
            pedido.id;

        $("importe-pedido").textContent =
            formatearPrecio(pedido.total);

        const layout = document.querySelector(
            ".carrito-layout"
        );

        if (layout) {

            layout.hidden = true;

        }

        confirmacion.hidden = false;

        document.title =
            "Pedido confirmado | OLYMPO*GIRLS";

        // El pedido ya fue confirmado por el servidor.
        // Un error local no debe permitir enviarlo otra vez.

        try {

            limpiarProductosComprados(solicitud);

            sessionStorage.removeItem(CLAVE_CUPON);

            sessionStorage.removeItem(CLAVE_SOLICITUD);

            solicitudPendiente = null;

        } catch (error) {

            console.error(
                "Pedido registrado, pero ocurrió un error al limpiar los datos locales:",
                error
            );

            const aviso = document.createElement("p");

            aviso.textContent =
                "Tu pedido fue confirmado, pero no se pudo limpiar completamente el carrito. No vuelvas a enviar esta compra.";

            confirmacion.appendChild(aviso);

        }

        actualizarContador();

        actualizarStockVisual();

        actualizarBoton();

        mostrarNotificacion(
            "¡Tu pedido ha sido confirmado!"
        );

        confirmacion.setAttribute(
            "tabindex",
            "-1"
        );

        confirmacion.focus();

    }

    // ==========================================
    // DETECTAR CAMBIOS EN OTRAS PESTAÑAS
    // ==========================================

    window.addEventListener("storage", evento => {

        if (!$("formulario-pedido")) return;

        if (
            pedidoConfirmado ||
            enviandoPedido ||
            solicitudPendiente
        ) return;

        if (
            evento.key === CLAVE_CARRITO ||
            evento.key === null
        ) {

            compraPreparada = false;

            actualizarBoton();

            mostrarEstado(
                "El carrito cambió en otra pestaña. Recarga la página para actualizar tu pedido."
            );

        }

    });

    // ==========================================
    // ACTUALIZAR AL REGRESAR A LA PÁGINA
    // ==========================================

    window.addEventListener("pageshow", evento => {

        if (!evento.persisted) return;

        if (!$("formulario-pedido")) return;

        if (
            pedidoConfirmado ||
            enviandoPedido
        ) return;

        compraPreparada = false;

        actualizarBoton();

        prepararCompra();

    });

})();

// ==========================================
// FIN DEL ARCHIVO CHECKOUT.JS
// OLYMPO*GIRLS
// ==========================================
