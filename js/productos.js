
"use strict";

// ==========================================
// OLYMPO*GIRLS
// CATÁLOGO Y DETALLES DE PRODUCTOS
// ==========================================

const CLAVE_FAVORITOS = "olympo_favoritos";

let catalogoCompleto = [];
let catalogoCargado = false;

// ==========================================
// INICIALIZACIÓN
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("catalogo-productos")) {
        iniciarCatalogo();
    }

    if (document.getElementById("detalle-producto")) {
        cargarDetalle();
    }
});

// ==========================================
// CONSULTAR API
// ==========================================

async function consultarProductos(ruta = "/api/productos") {
    const respuesta = await fetch(ruta, {
        method: "GET",
        cache: "no-store",
        headers: {
            Accept: "application/json"
        }
    });

    if (!respuesta.ok) {
        throw new Error(
            `Error de conexión: ${respuesta.status}`
        );
    }

    return await respuesta.json();
}

// ==========================================
// VALIDAR PRODUCTOS
// ==========================================

function validarProductoCatalogo(producto) {
    return (
        producto !== null &&
        typeof producto === "object" &&
        producto.id !== undefined &&
        producto.id !== null &&
        typeof producto.nombre === "string" &&
        producto.nombre.trim() !== "" &&
        typeof producto.categoria === "string" &&
        typeof producto.coleccion === "string" &&
        Number.isSafeInteger(producto.precio) &&
        producto.precio >= 0 &&
        Number.isSafeInteger(producto.stock) &&
        producto.stock >= 0
    );
}

// ==========================================
// CARGAR CATÁLOGO
// ==========================================

async function iniciarCatalogo() {
    const estado = document.getElementById(
        "resultado-productos"
    );

    catalogoCargado = false;

    if (estado) {
        estado.textContent = "Cargando productos...";
    }

    try {
        const datos = await consultarProductos();

        if (!Array.isArray(datos)) {
            throw new Error("Formato de catálogo incorrecto.");
        }

        catalogoCompleto = datos.filter(
            validarProductoCatalogo
        );

        cargarOpcionesFiltros();
        configurarFiltros();
        leerParametrosURL();

        catalogoCargado = true;

        filtrarProductos();

    } catch (error) {
        catalogoCargado = false;

        if (estado) {
            estado.textContent =
                "No fue posible cargar el catálogo.";
        }

        const contenedor = document.getElementById(
            "catalogo-productos"
        );

        if (contenedor) {
            contenedor.replaceChildren();

            const mensaje = document.createElement("p");

            mensaje.textContent =
                "Verifica la conexión con el servidor.";

            contenedor.appendChild(mensaje);
        }

        console.error("Error del catálogo:", error);
    }
}

// ==========================================
// CATEGORÍAS Y COLECCIONES
// ==========================================

function cargarOpcionesFiltros() {
    const categorias = [
        ...new Set(
            catalogoCompleto.map(p => p.categoria)
        )
    ].filter(Boolean);

    const colecciones = [
        ...new Set(
            catalogoCompleto.map(p => p.coleccion)
        )
    ].filter(Boolean);

    categorias.sort((a, b) =>
        a.localeCompare(b, "es")
    );

    colecciones.sort((a, b) =>
        a.localeCompare(b, "es")
    );

    agregarOpciones("categoria", categorias);
    agregarOpciones("coleccion", colecciones);
}

function agregarOpciones(id, valores) {
    const select = document.getElementById(id);

    if (!select) return;

    const valorAnterior = select.value;

    select.replaceChildren();

    const opcionGeneral = document.createElement("option");

    opcionGeneral.value = "";
    opcionGeneral.textContent = "Todas";

    select.appendChild(opcionGeneral);

    valores.forEach(valor => {
        const opcion = document.createElement("option");

        opcion.value = valor;
        opcion.textContent = valor;

        select.appendChild(opcion);
    });

    if (valores.includes(valorAnterior)) {
        select.value = valorAnterior;
    }
}

// ==========================================
// NORMALIZAR TEXTO
// ==========================================

function normalizarTexto(texto) {
    return String(texto ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

// ==========================================
// PARÁMETROS DE NAVEGACIÓN
// ==========================================

function leerParametrosURL() {
    const parametros = new URLSearchParams(
        window.location.search
    );

    const buscar = document.getElementById("buscar");

    if (buscar) {
        buscar.value = (
            parametros.get("buscar") || ""
        ).slice(0, 100);
    }

    seleccionarOpcionURL(
        "categoria",
        parametros.get("categoria")
    );

    seleccionarOpcionURL(
        "coleccion",
        parametros.get("coleccion")
    );

    seleccionarOpcionURL(
        "orden",
        parametros.get("orden")
    );

    const minimo = document.getElementById("precio-minimo");
    const maximo = document.getElementById("precio-maximo");
    const favoritos = document.getElementById("solo-favoritos");

    if (minimo) {
        minimo.value =
            parametros.get("precio-minimo") || "";
    }

    if (maximo) {
        maximo.value =
            parametros.get("precio-maximo") || "";
    }

    if (favoritos) {
        favoritos.checked =
            parametros.get("favoritos") === "true";
    }
}

function seleccionarOpcionURL(id, valor) {
    const select = document.getElementById(id);

    if (!select || !valor) return;

    const opcion = Array.from(select.options).find(
        item =>
            normalizarTexto(item.value) ===
            normalizarTexto(valor)
    );

    if (opcion) {
        select.value = opcion.value;
    }
}

// ==========================================
// CONFIGURACIÓN DE FILTROS
// ==========================================

function configurarFiltros() {
    const filtros = [
        "buscar",
        "categoria",
        "coleccion",
        "precio-minimo",
        "precio-maximo",
        "orden",
        "solo-favoritos"
    ];

    filtros.forEach(id => {
        const elemento = document.getElementById(id);

        if (!elemento) return;

        const evento =
            elemento.tagName === "SELECT" ||
            elemento.type === "checkbox"
                ? "change"
                : "input";

        elemento.addEventListener(
            evento,
            filtrarProductos
        );
    });

    const botonLimpiar = document.getElementById(
        "limpiar-filtros"
    );

    if (botonLimpiar) {
        botonLimpiar.addEventListener(
            "click",
            limpiarFiltros
        );
    }
}

// ==========================================
// LIMPIAR FILTROS
// ==========================================

function limpiarFiltros() {
    const filtros = [
        "buscar",
        "categoria",
        "coleccion",
        "precio-minimo",
        "precio-maximo",
        "orden",
        "solo-favoritos"
    ];

    filtros.forEach(id => {
        const elemento = document.getElementById(id);

        if (!elemento) return;

        if (elemento.type === "checkbox") {
            elemento.checked = false;
        } else {
            elemento.value = "";
        }

        elemento.removeAttribute("aria-invalid");
    });

    history.replaceState(
        null,
        "",
        window.location.pathname
    );

    mostrarMensajeFiltros("");

    filtrarProductos();
}

// ==========================================
// VALIDAR PRECIOS
// ==========================================

function obtenerPrecioFiltro(id) {
    const campo = document.getElementById(id);

    if (!campo) {
        return {
            valido: true,
            valor: null
        };
    }

    if (campo.validity.badInput) {
        return {
            valido: false,
            valor: null
        };
    }

    const texto = campo.value.trim();

    if (texto === "") {
        return {
            valido: true,
            valor: null
        };
    }

    const valor = Number(texto);

    const valido =
        /^\d+$/.test(texto) &&
        Number.isSafeInteger(valor) &&
        valor >= 0 &&
        campo.validity.valid;

    return {
        valido,
        valor: valido ? valor : null
    };
}

// ==========================================
// MENSAJES DE VALIDACIÓN
// ==========================================

function mostrarMensajeFiltros(mensaje) {
    const elemento = document.getElementById(
        "mensaje-filtros"
    );

    if (elemento) {
        elemento.textContent = mensaje;

        elemento.style.color = mensaje
            ? "#B42318"
            : "";
    }
}

function marcarPrecioInvalido(id, invalido) {
    const campo = document.getElementById(id);

    if (!campo) return;

    if (invalido) {
        campo.setAttribute("aria-invalid", "true");
    } else {
        campo.removeAttribute("aria-invalid");
    }
}

// ==========================================
// FILTRAR Y ORDENAR PRODUCTOS
// ==========================================

function filtrarProductos() {
    if (!catalogoCargado) return;

    const buscar = normalizarTexto(
        document.getElementById("buscar")?.value
    );

    const categoria =
        document.getElementById("categoria")?.value || "";

    const coleccion =
        document.getElementById("coleccion")?.value || "";

    const orden =
        document.getElementById("orden")?.value || "";

    const soloFavoritos =
        document.getElementById("solo-favoritos")?.checked
        || false;

    const minimo = obtenerPrecioFiltro("precio-minimo");
    const maximo = obtenerPrecioFiltro("precio-maximo");

    marcarPrecioInvalido(
        "precio-minimo",
        !minimo.valido
    );

    marcarPrecioInvalido(
        "precio-maximo",
        !maximo.valido
    );

    const titulo = document.getElementById(
        "titulo-catalogo"
    );

    if (titulo) {
        titulo.textContent = soloFavoritos
            ? "Mis favoritos"
            : "Catálogo divino";
    }

    // Validar números incorrectos

    if (!minimo.valido || !maximo.valido) {
        const mensaje =
            "Ingresa precios enteros mayores o iguales a cero, sin puntos ni símbolos.";

        mostrarMensajeFiltros(mensaje);

        mostrarCatalogo([], mensaje);

        return;
    }

    // Validar rango de precios

    if (
        minimo.valor !== null &&
        maximo.valor !== null &&
        minimo.valor > maximo.valor
    ) {
        const mensaje =
            "El precio mínimo no puede superar el precio máximo.";

        marcarPrecioInvalido("precio-minimo", true);
        marcarPrecioInvalido("precio-maximo", true);

        mostrarMensajeFiltros(mensaje);

        mostrarCatalogo([], mensaje);

        return;
    }

    mostrarMensajeFiltros("");

    const favoritos = obtenerFavoritos();

    // Aplicar todos los filtros

    let productos = catalogoCompleto.filter(producto => {
        const texto = normalizarTexto(
            `${producto.nombre}
             ${producto.categoria}
             ${producto.descripcion || ""}
             ${producto.coleccion}`
        );

        const coincideBusqueda =
            texto.includes(buscar);

        const coincideCategoria =
            !categoria ||
            producto.categoria === categoria;

        const coincideColeccion =
            !coleccion ||
            producto.coleccion === coleccion;

        const coincideMinimo =
            minimo.valor === null ||
            producto.precio >= minimo.valor;

        const coincideMaximo =
            maximo.valor === null ||
            producto.precio <= maximo.valor;

        const coincideFavorito =
            !soloFavoritos ||
            favoritos.includes(String(producto.id));

        return (
            coincideBusqueda &&
            coincideCategoria &&
            coincideColeccion &&
            coincideMinimo &&
            coincideMaximo &&
            coincideFavorito
        );
    });

    // Ordenar de menor a mayor precio

    if (orden === "menor") {
        productos.sort(
            (a, b) => a.precio - b.precio
        );
    }

    // Ordenar de mayor a menor precio

    if (orden === "mayor") {
        productos.sort(
            (a, b) => b.precio - a.precio
        );
    }

    // Ordenar alfabéticamente

    if (orden === "nombre") {
        productos.sort((a, b) =>
            a.nombre.localeCompare(
                b.nombre,
                "es",
                { sensitivity: "base" }
            )
        );
    }

    mostrarCatalogo(productos);
}

// ==========================================
// MOSTRAR PRODUCTOS
// ==========================================

function mostrarCatalogo(productos, error = "") {
    const contenedor = document.getElementById(
        "catalogo-productos"
    );

    const resultado = document.getElementById(
        "resultado-productos"
    );

    if (!contenedor) return;

    contenedor.replaceChildren();

    if (resultado) {
        resultado.textContent = error
            ? "Revisa los filtros de precios."
            : productos.length === 1
                ? "1 producto encontrado"
                : `${productos.length} productos encontrados`;
    }

    if (error) return;

    if (productos.length === 0) {
        const mensaje = document.createElement("p");

        mensaje.textContent =
            "No encontramos productos con estos filtros.";

        mensaje.style.gridColumn = "1 / -1";
        mensaje.style.textAlign = "center";
        mensaje.style.padding = "30px 15px";

        contenedor.appendChild(mensaje);

        return;
    }

    const fragmento = document.createDocumentFragment();

    productos.forEach(producto => {
        const tarjeta = crearTarjetaProducto(producto);

        tarjeta.appendChild(
            crearBotonFavorito(producto.id)
        );

        fragmento.appendChild(tarjeta);
    });

    contenedor.appendChild(fragmento);

    actualizarStockVisual();
    actualizarContador();
}

// ==========================================
// OBTENER FAVORITOS
// ==========================================

function obtenerFavoritos() {
    try {
        const datos = JSON.parse(
            localStorage.getItem(CLAVE_FAVORITOS) || "[]"
        );

        if (!Array.isArray(datos)) {
            return [];
        }

        return [
            ...new Set(
                datos
                    .filter(id =>
                        typeof id === "string" ||
                        typeof id === "number"
                    )
                    .map(String)
            )
        ];

    } catch {
        return [];
    }
}

// ==========================================
// AGREGAR O ELIMINAR FAVORITOS
// ==========================================

function cambiarFavorito(id) {
    id = String(id);

    let favoritos = obtenerFavoritos();

    if (favoritos.includes(id)) {
        favoritos = favoritos.filter(
            favorito => favorito !== id
        );
    } else {
        favoritos.push(id);
    }

    try {
        localStorage.setItem(
            CLAVE_FAVORITOS,
            JSON.stringify(favoritos)
        );

        const agregado = favoritos.includes(id);

        mostrarNotificacion(
            agregado
                ? "Producto agregado a favoritos."
                : "Producto eliminado de favoritos."
        );

        return agregado;

    } catch {
        mostrarNotificacion(
            "No fue posible guardar los favoritos."
        );

        return obtenerFavoritos().includes(id);
    }
}

// ==========================================
// ACTUALIZAR BOTONES DE FAVORITOS
// ==========================================

function actualizarBotonFavorito(boton, agregado) {
    boton.textContent = agregado
        ? "♥ Quitar de favoritos"
        : "♡ Añadir a favoritos";

    boton.setAttribute(
        "aria-pressed",
        String(agregado)
    );

    boton.classList.toggle(
        "seleccionado",
        agregado
    );
}

function actualizarFavoritosVisuales() {
    const favoritos = obtenerFavoritos();

    document.querySelectorAll(
        "[data-favorito-id]"
    ).forEach(boton => {
        const agregado = favoritos.includes(
            String(boton.dataset.favoritoId)
        );

        actualizarBotonFavorito(
            boton,
            agregado
        );
    });
}

// ==========================================
// CREAR BOTÓN DE FAVORITOS
// ==========================================

function crearBotonFavorito(id) {
    const boton = document.createElement("button");

    boton.type = "button";
    boton.className = "btn-favorito";
    boton.dataset.favoritoId = String(id);

    actualizarBotonFavorito(
        boton,
        obtenerFavoritos().includes(String(id))
    );

    boton.addEventListener("click", () => {
        cambiarFavorito(id);

        actualizarFavoritosVisuales();

        const filtro = document.getElementById(
            "solo-favoritos"
        );

        if (filtro?.checked) {
            filtrarProductos();
        }
    });

    return boton;
}

// ==========================================
// DETALLE INDIVIDUAL
// ==========================================

async function cargarDetalle() {
    const parametros = new URLSearchParams(
        window.location.search
    );

    const id = parametros.get("id");

    const estado = document.getElementById(
        "estado-detalle"
    );

    const contenedor = document.getElementById(
        "detalle-producto"
    );

    if (!contenedor) return;

    if (!id || !id.trim()) {
        const mensaje =
            "No se ha seleccionado un producto.";

        if (estado) {
            estado.textContent = mensaje;
        } else {
            contenedor.textContent = mensaje;
        }

        return;
    }

    if (estado) {
        estado.textContent = "Cargando producto...";
    }

    try {
        const producto = await consultarProductos(
            `/api/productos/${encodeURIComponent(id)}`
        );

        if (
            !validarProductoCatalogo(producto) ||
            String(producto.id) !== id
        ) {
            throw new Error("Producto incorrecto.");
        }

        mostrarDetalle(producto);

        if (estado) {
            estado.textContent = "";
        }

        document.title =
            `${producto.nombre} | OLYMPO*GIRLS`;

        await cargarRelacionados(producto);

    } catch (error) {
        contenedor.replaceChildren();

        const mensaje =
            "El producto solicitado no está disponible.";

        if (estado) {
            estado.textContent = mensaje;
        } else {
            contenedor.textContent = mensaje;
        }

        console.error("Error del detalle:", error);
    }
}

// ==========================================
// MOSTRAR DETALLE DEL PRODUCTO
// ==========================================

function mostrarDetalle(producto) {
    const contenedor = document.getElementById(
        "detalle-producto"
    );

    if (!contenedor) return;

    contenedor.replaceChildren();

    // Imagen

    const imagen = document.createElement("img");

    imagen.className = "detalle-imagen";

    imagen.src = obtenerImagenProducto(
        producto.imagen
    );

    imagen.alt = producto.nombre;
    imagen.decoding = "async";

    imagen.addEventListener("error", () => {
        imagen.src = "/assets/img/default.svg";
    }, { once: true });

    // Información

    const informacion = document.createElement("div");

    informacion.className = "detalle-informacion";

    // Colección

    const coleccion = document.createElement("p");

    coleccion.className = "etiqueta";

    coleccion.textContent =
        `COLECCIÓN ${producto.coleccion.toUpperCase()}`;

    // Nombre

    const nombre = document.createElement("h1");

    nombre.textContent = producto.nombre;

    // Descripción

    const descripcion = document.createElement("p");

    descripcion.textContent =
        producto.descripcion ||
        "Descubre tu próximo ritual de belleza.";

    // Categoría

    const categoria = document.createElement("p");

    categoria.textContent =
        `Categoría: ${producto.categoria}`;

    // Precio

    const precio = document.createElement("p");

    precio.className = "detalle-precio";

    precio.textContent = formatearPrecio(
        producto.precio
    );

    // Stock

    const stock = document.createElement("p");

    stock.className = "producto-stock";

    stock.dataset.stockId = String(producto.id);
    stock.dataset.stockTotal = String(producto.stock);

    stock.setAttribute("aria-live", "polite");

    // Botón de compra

    const boton = document.createElement("button");

    boton.type = "button";
    boton.className = "btn";

    boton.dataset.compraId = String(producto.id);
    boton.dataset.stockTotal = String(producto.stock);

    boton.textContent = "Agregar al carrito";

    boton.addEventListener("click", async () => {
        await agregarAlCarrito(producto);
    });

    // Botón de favoritos

    const favorito = crearBotonFavorito(
        producto.id
    );

    informacion.append(
        coleccion,
        nombre,
        precio,
        descripcion,
        categoria,
        stock,
        boton,
        favorito
    );

    contenedor.append(
        imagen,
        informacion
    );

    actualizarStockVisual();
    actualizarContador();
}

// ==========================================
// PRODUCTOS RELACIONADOS
// ==========================================

async function cargarRelacionados(producto) {
    const contenedor = document.getElementById(
        "productos-relacionados"
    );

    if (!contenedor) return;

    try {
        const datos = await consultarProductos();

        if (!Array.isArray(datos)) {
            throw new Error("Catálogo incorrecto.");
        }

        const relacionados = datos
            .filter(validarProductoCatalogo)
            .filter(p =>
                String(p.id) !== String(producto.id)
            )
            .sort((a, b) => {
                const relevanciaA =
                    Number(a.categoria === producto.categoria) * 2 +
                    Number(a.coleccion === producto.coleccion);

                const relevanciaB =
                    Number(b.categoria === producto.categoria) * 2 +
                    Number(b.coleccion === producto.coleccion);

                return relevanciaB - relevanciaA;
            })
            .slice(0, 4);

        contenedor.replaceChildren();

        if (relacionados.length === 0) {
            contenedor.textContent =
                "No hay productos relacionados disponibles.";

            return;
        }

        const fragmento = document.createDocumentFragment();

        relacionados.forEach(item => {
            const tarjeta = crearTarjetaProducto(item);

            tarjeta.appendChild(
                crearBotonFavorito(item.id)
            );

            fragmento.appendChild(tarjeta);
        });

        contenedor.appendChild(fragmento);

        actualizarStockVisual();

    } catch (error) {
        contenedor.textContent =
            "No fue posible cargar las recomendaciones.";

        console.error("Error de recomendaciones:", error);
    }
}

// ==========================================
// ACTUALIZIZAR INVENTARIO DEL CATÁLOGO
// ==========================================

async function actualizarInventarioCatalogo() {
    if (!catalogoCargado) return;

    try {
        const datos = await consultarProductos();

        if (!Array.isArray(datos)) return;

        catalogoCompleto = datos.filter(
            validarProductoCatalogo
        );

        cargarOpcionesFiltros();

        filtrarProductos();

    } catch (error) {
        console.error(
            "No fue posible actualizar el inventario:",
            error
        );
    }
}

// ==========================================
// SINCRONIZACIÓN ENTRE PESTAÑAS
// ==========================================

window.addEventListener("storage", evento => {
    if (
        evento.key === CLAVE_FAVORITOS ||
        evento.key === null
    ) {
        actualizarFavoritosVisuales();

        const filtro = document.getElementById(
            "solo-favoritos"
        );

        if (filtro?.checked) {
            filtrarProductos();
        }
    }

    if (
        evento.key === CLAVE_CARRITO ||
        evento.key === null
    ) {
        actualizarStockVisual();
        actualizarContador();
    }
});

// ==========================================
// ACTUALIZAR AL REGRESAR A LA PÁGINA
// ==========================================

window.addEventListener("pageshow", evento => {
    if (!evento.persisted) return;

    actualizarFavoritosVisuales();
    actualizarStockVisual();
    actualizarContador();

    if (document.getElementById("catalogo-productos")) {
        actualizarInventarioCatalogo();
    }

    if (document.getElementById("detalle-producto")) {
        cargarDetalle();
    }
});

// ==========================================
// FIN DEL ARCHIVO PRODUCTOS.JS
// OLYMPO*GIRLS
// ==========================================
