
"use strict";

// ==========================================
// OLYMPO*GIRLS
// JAVASCRIPT PRINCIPAL
// ==========================================

const API = "/api";
const CLAVE_CARRITO = "olympo_carrito";

const productosEnProceso = new Set();

let temporizadorNotificacion;

// ==========================================
// INICIALIZACIÓN DEL PROYECTO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    configurarMenu();
    actualizarContador();
    actualizarStockVisual();
    cargarDestacados();
    verificarServidor();

});

// ==========================================
// MENÚ RESPONSIVE
// ==========================================

function configurarMenu() {

    const boton = document.getElementById("menu-toggle");
    const menu = document.getElementById("menu-principal");

    if (!boton || !menu) return;

    function cambiarEstado(abierto) {

        menu.classList.toggle("activo", abierto);

        boton.setAttribute(
            "aria-expanded",
            String(abierto)
        );

        boton.setAttribute(
            "aria-label",
            abierto ? "Cerrar menú" : "Abrir menú"
        );

        boton.textContent = abierto ? "✕" : "☰";

    }

    boton.setAttribute(
        "aria-controls",
        "menu-principal"
    );

    cambiarEstado(false);

    boton.addEventListener("click", () => {

        cambiarEstado(
            !menu.classList.contains("activo")
        );

    });

    menu.querySelectorAll("a").forEach(enlace => {

        enlace.addEventListener("click", () => {
            cambiarEstado(false);
        });

    });

    document.addEventListener("keydown", evento => {

        if (
            evento.key === "Escape" &&
            menu.classList.contains("activo")
        ) {

            cambiarEstado(false);
            boton.focus();

        }

    });

    document.addEventListener("click", evento => {

        if (
            !menu.contains(evento.target) &&
            !boton.contains(evento.target)
        ) {
            cambiarEstado(false);
        }

    });

}

// ==========================================
// FORMATO DE MONEDA COLOMBIANA
// ==========================================

function formatearPrecio(precio) {

    const valor = Number(precio);

    if (!Number.isFinite(valor) || valor < 0) {
        return "$ 0";
    }

    return new Intl.NumberFormat("es-CO", {

        style: "currency",
        currency: "COP",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0

    }).format(valor);

}

// ==========================================
// VALIDAR PRODUCTOS
// ==========================================

function productoValido(producto) {

    return Boolean(

        producto &&
        typeof producto === "object" &&
        producto.id != null &&
        typeof producto.nombre === "string" &&
        producto.nombre.trim() !== "" &&
        Number.isSafeInteger(producto.precio) &&
        producto.precio >= 0 &&
        Number.isSafeInteger(producto.stock) &&
        producto.stock >= 0

    );

}

// ==========================================
// VALIDAR RUTA DE IMÁGENES
// ==========================================

function obtenerImagenProducto(imagen) {

    const rutaValida =
        /^\/assets\/img\/[\w-][\w.-]*\.(jpg|jpeg|png|webp|svg|avif|gif)$/i;

    if (
        typeof imagen === "string" &&
        rutaValida.test(imagen)
    ) {
        return imagen;
    }

    return "/assets/img/default.svg";

}

// ==========================================
// CONSULTAR PRODUCTOS DESTACADOS
// ==========================================

async function cargarDestacados() {

    const contenedor = document.getElementById(
        "productos-destacados"
    );

    const estado = document.getElementById(
        "estado-productos"
    );

    if (!contenedor) return;

    if (estado) {
        estado.textContent = "Cargando productos...";
    }

    try {

        const respuesta = await fetch(
            `${API}/productos`,
            { cache: "no-store" }
        );

        if (!respuesta.ok) {

            throw new Error(
                "Error al consultar los productos."
            );

        }

        const productos = await respuesta.json();

        if (!Array.isArray(productos)) {

            throw new Error(
                "Formato de productos incorrecto."
            );

        }

        const destacados = productos.filter(
            producto =>
                productoValido(producto) &&
                producto.destacado === true
        );

        const fragmento =
            document.createDocumentFragment();

        destacados.forEach(producto => {

            fragmento.appendChild(
                crearTarjetaProducto(producto)
            );

        });

        contenedor.replaceChildren(fragmento);

        if (estado) {

            estado.textContent = destacados.length
                ? ""
                : "No hay productos destacados disponibles.";

        }

        actualizarStockVisual();

    } catch (error) {

        contenedor.replaceChildren();

        const mensaje =
            "No fue posible cargar los productos. " +
            "Verifica que el servidor esté ejecutándose.";

        if (estado) {

            estado.textContent = mensaje;

        } else {

            const aviso = document.createElement("p");

            aviso.textContent = mensaje;

            contenedor.appendChild(aviso);

        }

        console.error(
            "Error al cargar destacados:",
            error
        );

    }

}

// ==========================================
// CREAR TARJETAS DE PRODUCTOS
// ==========================================

function crearTarjetaProducto(producto) {

    const tarjeta = document.createElement("article");

    tarjeta.className = "producto-card";

    tarjeta.dataset.productoId = producto.id;

    // IMAGEN

    const imagen = document.createElement("img");

    imagen.src = obtenerImagenProducto(
        producto.imagen
    );

    imagen.alt = producto.nombre;
    imagen.loading = "lazy";

    imagen.addEventListener("error", () => {

        imagen.src = "/assets/img/default.svg";

    }, { once: true });

    // INFORMACIÓN

    const info = document.createElement("div");

    info.className = "producto-info";

    // CATEGORÍA

    const categoria = document.createElement("p");

    categoria.className = "producto-categoria";

    categoria.textContent =
        producto.categoria || "Belleza";

    // NOMBRE

    const nombre = document.createElement("h3");

    nombre.textContent = producto.nombre;

    // PRECIO

    const precio = document.createElement("p");

    precio.className = "producto-precio";

    precio.textContent = formatearPrecio(
        producto.precio
    );

    // INVENTARIO

    const stock = document.createElement("p");

    stock.className = "producto-stock";

    stock.dataset.stockId = producto.id;
    stock.dataset.stockTotal = producto.stock;

    const disponible = stockDisponible(producto);

    stock.textContent = disponible > 0
        ? `Disponibles: ${disponible}`
        : producto.stock === 0
            ? "Producto agotado"
            : "Sin unidades adicionales disponibles";

    // VER DETALLES

    const detalle = document.createElement("a");

    detalle.className = "btn btn-claro";

    detalle.href =
        `/pages/detalle.html?id=${encodeURIComponent(producto.id)}`;

    detalle.textContent = "Ver detalles";

    // AGREGAR AL CARRITO

    const boton = document.createElement("button");

    boton.className = "btn";
    boton.type = "button";

    boton.dataset.compraId = producto.id;
    boton.dataset.stockTotal = producto.stock;

    boton.disabled = disponible <= 0;

    boton.textContent = disponible > 0
        ? "Agregar al carrito"
        : producto.stock === 0
            ? "Agotado"
            : "Límite alcanzado";

    boton.addEventListener("click", async () => {

        await agregarAlCarrito(producto);

    });

    // CONSTRUIR TARJETA

    info.append(
        categoria,
        nombre,
        precio,
        stock,
        detalle,
        boton
    );

    tarjeta.append(imagen, info);

    return tarjeta;

}

// ==========================================
// OBTENER CARRITO ALMACENADO
// ==========================================

function obtenerCarrito() {

    try {

        const datos = JSON.parse(

            localStorage.getItem(CLAVE_CARRITO) || "[]"

        );

        if (!Array.isArray(datos)) {
            return [];
        }

        return datos.filter(item =>

            item &&
            typeof item === "object" &&
            item.id != null &&
            Number.isSafeInteger(item.cantidad) &&
            item.cantidad > 0

        );

    } catch (error) {

        console.warn(
            "No fue posible leer el carrito:",
            error
        );

        return [];

    }

}

// ==========================================
// GUARDAR CARRITO
// ==========================================

function guardarCarritoPrincipal(carrito) {

    if (!Array.isArray(carrito)) {

        throw new Error(
            "El carrito debe ser un arreglo."
        );

    }

    localStorage.setItem(

        CLAVE_CARRITO,
        JSON.stringify(carrito)

    );

    actualizarContador();
    actualizarStockVisual();

}

// ==========================================
// CANTIDAD DE PRODUCTOS EN EL CARRITO
// ==========================================

function cantidadEnCarrito(id) {

    return obtenerCarrito()

        .filter(item =>
            String(item.id) === String(id)
        )

        .reduce(
            (total, item) => total + item.cantidad,
            0
        );

}

// ==========================================
// CALCULAR STOCK DISPONIBLE
// ==========================================

function stockDisponible(producto) {

    if (!producto || producto.id == null) {
        return 0;
    }

    const stock = Number(producto.stock);

    if (
        !Number.isSafeInteger(stock) ||
        stock < 0
    ) {
        return 0;
    }

    return Math.max(

        0,
        stock - cantidadEnCarrito(producto.id)

    );

}

// ==========================================
// SINCRONIZAR STOCK CON EL SERVIDOR
// ==========================================

function sincronizarStockProducto(producto) {

    if (!productoValido(producto)) return;

    document.querySelectorAll(

        "[data-stock-id], [data-compra-id]"

    ).forEach(elemento => {

        const id =
            elemento.dataset.stockId ||
            elemento.dataset.compraId;

        if (String(id) === String(producto.id)) {

            elemento.dataset.stockTotal =
                producto.stock;

        }

    });

    actualizarStockVisual();

}

// ==========================================
// AGREGAR PRODUCTOS AL CARRITO
// ==========================================

async function agregarAlCarrito(producto) {

    if (!producto || producto.id == null) {

        mostrarNotificacion(
            "El producto no es válido."
        );

        return false;

    }

    const id = String(producto.id);

    // EVITAR SOLICITUDES SIMULTÁNEAS

    if (productosEnProceso.has(id)) {
        return false;
    }

    productosEnProceso.add(id);

    actualizarStockVisual();

    try {

        // CONSULTAR INVENTARIO REAL

        const respuesta = await fetch(

            `${API}/productos/${encodeURIComponent(id)}`,

            { cache: "no-store" }

        );

        if (!respuesta.ok) {

            throw new Error(
                "Producto no disponible."
            );

        }

        const actualizado = await respuesta.json();

        if (
            !productoValido(actualizado) ||
            String(actualizado.id) !== id
        ) {

            throw new Error(
                "Información del producto incorrecta."
            );

        }

        // ACTUALIZAR INVENTARIO VISUAL

        sincronizarStockProducto(actualizado);

        // CONSULTAR CARRITO ACTUAL

        const carrito = obtenerCarrito();

        const existente = carrito.find(

            item => String(item.id) === id

        );

        const disponible = stockDisponible(
            actualizado
        );

        // VALIDAR EXISTENCIAS

        if (disponible <= 0) {

            mostrarNotificacion(

                actualizado.stock === 0

                    ? "Este producto está agotado."

                    : "No hay más unidades disponibles."

            );

            return false;

        }

        // ACTUALIZAR PRODUCTO EXISTENTE

        if (existente) {

            existente.cantidad += 1;

            existente.nombre = actualizado.nombre;
            existente.stock = actualizado.stock;
            existente.precio = actualizado.precio;

            existente.imagen = obtenerImagenProducto(
                actualizado.imagen
            );

        } else {

            // AGREGAR NUEVO PRODUCTO

            carrito.push({

                id: actualizado.id,

                nombre: actualizado.nombre,

                precio: actualizado.precio,

                imagen: obtenerImagenProducto(
                    actualizado.imagen
                ),

                stock: actualizado.stock,

                cantidad: 1

            });

        }

        // GUARDAR CAMBIOS

        guardarCarritoPrincipal(carrito);

        // NOTIFICAR RESULTADO

        mostrarNotificacion(

            `${actualizado.nombre} agregado al carrito.`

        );

        return true;

    } catch (error) {

        mostrarNotificacion(

            "No fue posible agregar el producto. " +
            "Verifica la conexión y el almacenamiento."

        );

        console.error(
            "Error al agregar producto:",
            error
        );

        return false;

    } finally {

        productosEnProceso.delete(id);

        actualizarStockVisual();

    }

}

// ==========================================
// ACTUALIZAR CONTADOR DEL CARRITO
// ==========================================

function actualizarContador() {

    const contador = document.getElementById(
        "contador-carrito"
    );

    if (!contador) return;

    const cantidad = obtenerCarrito().reduce(

        (total, producto) =>
            total + producto.cantidad,

        0

    );

    contador.textContent = String(cantidad);

    contador.setAttribute(

        "aria-label",

        `${cantidad} unidades en el carrito`

    );

}

// ==========================================
// ACTUALIZAR STOCK VISUAL
// ==========================================

function actualizarStockVisual() {

    // ACTUALIZAR TEXTOS DE INVENTARIO

    document.querySelectorAll(

        "[data-stock-id]"

    ).forEach(elemento => {

        const producto = {

            id: elemento.dataset.stockId,

            stock: Number(
                elemento.dataset.stockTotal
            )

        };

        const disponible = stockDisponible(producto);

        if (producto.stock === 0) {

            elemento.textContent = "Producto agotado";

        } else if (disponible > 0) {

            elemento.textContent =
                `Disponibles: ${disponible}`;

        } else {

            elemento.textContent =
                "Sin unidades adicionales disponibles";

        }

    });

    // ACTUALIZAR BOTONES DE COMPRA

    document.querySelectorAll(

        "[data-compra-id]"

    ).forEach(boton => {

        const producto = {

            id: boton.dataset.compraId,

            stock: Number(
                boton.dataset.stockTotal
            )

        };

        const disponible = stockDisponible(producto);

        const procesando = productosEnProceso.has(
            String(producto.id)
        );

        boton.disabled =
            procesando || disponible <= 0;

        boton.setAttribute(
            "aria-busy",
            String(procesando)
        );

        if (procesando) {

            boton.textContent = "Agregando...";

        } else if (producto.stock === 0) {

            boton.textContent = "Agotado";

        } else if (disponible <= 0) {

            boton.textContent = "Límite alcanzado";

        } else {

            boton.textContent = "Agregar al carrito";

        }

    });

}

// ==========================================
// NOTIFICACIONES DEL SISTEMA
// ==========================================

function mostrarNotificacion(mensaje) {

    let notificacion = document.getElementById(
        "notificacion"
    );

    // CREAR NOTIFICACIÓN SI NO EXISTE

    if (!notificacion) {

        notificacion = document.createElement("div");

        notificacion.id = "notificacion";

        notificacion.className = "notificacion";

        document.body.appendChild(notificacion);

    }

    notificacion.setAttribute("role", "status");

    notificacion.setAttribute("aria-live", "polite");

    notificacion.setAttribute("aria-atomic", "true");

    clearTimeout(temporizadorNotificacion);

    notificacion.textContent = String(mensaje);

    notificacion.classList.add("visible");

    temporizadorNotificacion = setTimeout(() => {

        notificacion.classList.remove("visible");

        notificacion.textContent = "";

    }, 3500);

}

// ==========================================
// VERIFICAR CONEXIÓN CON NODE.JS
// ==========================================

async function verificarServidor() {

    const estado = document.getElementById(
        "estado-servidor"
    );

    if (!estado) return;

    try {

        const respuesta = await fetch(

            `${API}/estado`,

            { cache: "no-store" }

        );

        if (!respuesta.ok) {

            throw new Error(
                "Servidor no disponible."
            );

        }

        const datos = await respuesta.json();

        estado.textContent =

            `● ${datos.estado || "Servidor activo"} | v${datos.version || "1.0.0"}`;

        estado.dataset.conexion = "activo";

    } catch (error) {

        estado.textContent = "● Servidor no disponible";

        estado.dataset.conexion = "inactivo";

        console.error(
            "Error de conexión:",
            error
        );

    }

}

// ==========================================
// SINCRONIZAR CARRITO ENTRE PESTAÑAS
// ==========================================

window.addEventListener("storage", evento => {

    if (
        evento.key === CLAVE_CARRITO ||
        evento.key === null
    ) {

        actualizarContador();
        actualizarStockVisual();

    }

});

// ==========================================
// ACTUALIZAR AL REGRESAR A LA PÁGINA
// ==========================================

window.addEventListener("pageshow", evento => {

    actualizarContador();
    actualizarStockVisual();

    if (evento.persisted) {

        cargarDestacados();
        verificarServidor();

    }

});

// ==========================================
// FIN DEL ARCHIVO SCRIPT.JS
// OLYMPO*GIRLS
// ==========================================
