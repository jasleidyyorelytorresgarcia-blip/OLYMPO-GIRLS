
// ==========================================
// OLYMPO*GIRLS
// PANEL ADMINISTRATIVO
// FASE 6.5
// ==========================================

(() => {

    "use strict";

    // ==========================================
    // CONFIGURACIÓN GENERAL
    // ==========================================

    const API_ADMIN = "/api/admin";

    const STOCK_BAJO = 5;

    const IMAGEN_DEFAULT = "/assets/img/default.svg";

    const TITULOS = {
        dashboard: "Panel administrativo",
        productos: "Gestión de productos",
        inventario: "Gestión de inventario",
        pedidos: "Gestión de pedidos",
        usuarios: "Gestión de usuarios",
        cupones: "Gestión de cupones",
        reportes: "Reportes comerciales"
    };

    const TRANSICIONES = {
        "Confirmado": [
            "En preparación",
            "Cancelado"
        ],
        "En preparación": [
            "Enviado",
            "Cancelado"
        ],
        "Enviado": [
            "Entregado"
        ],
        "Entregado": [],
        "Cancelado": []
    };

    // ==========================================
    // ESTADO DE LA APLICACIÓN
    // ==========================================

    let administrador = null;

    let productos = [];
    let categorias = [];
    let pedidos = [];
    let usuarios = [];
    let cupones = [];

    let reporteActual = null;
    let periodoReporte = null;

    let seccionActual = "dashboard";

    let productoEdicion = null;
    let productoInventario = null;
    let pedidoEdicion = null;
    let usuarioEdicion = null;

    let operacionActiva = false;
    let accesoAutorizado = false;
    let versionCarga = 0;

    // ==========================================
    // FUNCIONES AUXILIARES
    // ==========================================

    const $ = id => document.getElementById(id);

    const valor = id => $(id).value.trim();

    const numero = id => $(id).valueAsNumber;

    const asignar = (id, dato) => {
        $(id).value = dato ?? "";
    };

    const texto = (id, dato) => {
        $(id).textContent = dato ?? "";
    };

    const dinero = dato => {

        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0,
            minimumFractionDigits: 0
        }).format(Number(dato) || 0);
    };

    const cantidad = dato => {

        return new Intl.NumberFormat("es-CO")
            .format(Number(dato) || 0);
    };

    function fecha(dato) {

        if (!dato) return "Sin fecha";

        const resultado = new Date(dato);

        if (Number.isNaN(resultado.getTime())) {
            return "Fecha inválida";
        }

        return new Intl.DateTimeFormat("es-CO", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "America/Bogota"
        }).format(resultado);
    }

    function normalizar(dato) {

        return String(dato ?? "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }

    function coincide(busqueda, ...datos) {

        return normalizar(
            datos.join(" ")
        ).includes(normalizar(busqueda));
    }

    function elemento(etiqueta, clase, contenido) {

        const nodo = document.createElement(etiqueta);

        if (clase) {
            nodo.className = clase;
        }

        if (contenido !== undefined) {
            nodo.textContent = contenido;
        }

        return nodo;
    }

    function buscarPorId(lista, id) {

        return lista.find(
            item => String(item.id) === String(id)
        );
    }

    function enteroValido(dato, minimo, maximo) {

        return (
            Number.isSafeInteger(dato) &&
            dato >= minimo &&
            dato <= maximo
        );
    }

    function exigirLista(datos) {

        if (!Array.isArray(datos)) {
            throw new Error(
                "El servidor devolvió datos inválidos."
            );
        }

        return datos;
    }

    // ==========================================
    // MENSAJES ADMINISTRATIVOS
    // ==========================================

    function mensaje(id, contenido = "", tipo = "") {

        const nodo = $(id);

        nodo.textContent = contenido;

        nodo.classList.remove(
            "admin-mensaje-exito",
            "admin-mensaje-error"
        );

        if (tipo === "exito") {
            nodo.classList.add("admin-mensaje-exito");
        }

        if (tipo === "error") {
            nodo.classList.add("admin-mensaje-error");
        }
    }

    function mensajeGeneral(contenido, tipo = "") {

        mensaje("admin-mensaje", contenido, tipo);
    }

    // ==========================================
    // CONTROL DE ACCESO
    // ==========================================

    function bloquearAcceso(contenido) {

        accesoAutorizado = false;

        versionCarga++;

        administrador = null;

        productos = [];
        categorias = [];
        pedidos = [];
        usuarios = [];
        cupones = [];

        reporteActual = null;
        periodoReporte = null;

        productoEdicion = null;
        productoInventario = null;
        pedidoEdicion = null;
        usuarioEdicion = null;

        cerrarMenu();

        document.querySelectorAll(
            ".admin-modal[open]"
        ).forEach(modal => modal.close());

        document.querySelectorAll(
            ".admin-tabla tbody"
        ).forEach(tabla => tabla.replaceChildren());

        [
            "grafico-inventario",
            "grafico-pedidos",
            "grafico-ventas",
            "alertas-inventario",
            "detalle-pedido-admin"
        ].forEach(id => $(id).replaceChildren());

        document.querySelectorAll(
            ".admin-form"
        ).forEach(formulario => formulario.reset());

        $("admin-layout").hidden = true;

        $("admin-acceso").hidden = false;

        texto("admin-estado-acceso", contenido);
    }

    // ==========================================
    // COMUNICACIÓN CON EL SERVIDOR
    // ==========================================

    async function solicitar(
        ruta,
        metodo = "GET",
        datos = undefined
    ) {

        const opciones = {
            method: metodo,
            credentials: "same-origin",
            cache: "no-store",
            headers: {
                "Accept": "application/json"
            }
        };

        if (metodo !== "GET") {

            opciones.headers["Content-Type"] =
                "application/json";

            opciones.body = JSON.stringify(datos ?? {});
        }

        let respuesta;

        try {

            respuesta = await fetch(
                API_ADMIN + ruta,
                opciones
            );

        } catch {

            throw new Error(
                "No fue posible conectar con el servidor."
            );
        }

        const resultado = await respuesta.json()
            .catch(() => null);

        if (
            respuesta.status === 401 ||
            respuesta.status === 403
        ) {

            bloquearAcceso(
                resultado?.mensaje ||
                "No tienes acceso administrativo."
            );

            throw new Error(
                resultado?.mensaje ||
                "Acceso no autorizado."
            );
        }

        if (!respuesta.ok) {

            const error = new Error(
                resultado?.mensaje ||
                "No fue posible completar la operación."
            );

            error.status = respuesta.status;

            throw error;
        }

        if (resultado === null) {

            throw new Error(
                "Respuesta inválida del servidor."
            );
        }

        return resultado;
    }

    async function verificarAcceso() {

        const datos = await solicitar("/estado");

        if (
            !datos.usuario ||
            datos.usuario.rol !== "admin"
        ) {

            bloquearAcceso(
                "Acceso exclusivo para administradores."
            );

            return false;
        }

        administrador = datos.usuario;

        accesoAutorizado = true;

        texto(
            "admin-nombre",
            administrador.nombre
        );

        $("admin-acceso").hidden = true;

        $("admin-layout").hidden = false;

        return true;
    }

    // ==========================================
    // BOTONES Y OPERACIONES
    // ==========================================

    function botonAccion(
        contenido,
        clase,
        accion,
        deshabilitado = false
    ) {

        const boton = elemento(
            "button",
            `admin-btn-accion ${clase}`,
            contenido
        );

        boton.type = "button";

        boton.disabled = deshabilitado;

        boton.addEventListener("click", async () => {

            if (
                operacionActiva ||
                !accesoAutorizado
            ) return;

            try {

                await accion();

            } catch (error) {

                mensajeGeneral(
                    error.message,
                    "error"
                );
            }
        });

        return boton;
    }

    function acciones(...botones) {

        const contenedor = elemento(
            "div",
            "admin-acciones"
        );

        contenedor.append(...botones);

        return contenedor;
    }

    async function ejecutarOperacion(
        formulario,
        idMensaje,
        tarea
    ) {

        if (
            operacionActiva ||
            !accesoAutorizado
        ) return;

        operacionActiva = true;

        const controles = formulario
            ? [...formulario.querySelectorAll(
                "button, input, select, textarea"
            )]
            : [];

        const estados = controles.map(
            control => control.disabled
        );

        controles.forEach(
            control => control.disabled = true
        );

        mensaje(idMensaje, "Procesando solicitud...");

        try {

            await tarea();

        } catch (error) {

            if (accesoAutorizado) {

                mensaje(
                    idMensaje,
                    error.message,
                    "error"
                );

                if (error.status === 409) {

                    mensajeGeneral(
                        "Los datos pueden haber cambiado. " +
                        "Cierra el formulario y vuelve a abrir la sección.",
                        "error"
                    );
                }
            }

        } finally {

            controles.forEach((control, indice) => {

                control.disabled = estados[indice];
            });

            operacionActiva = false;
        }
    }

    // ==========================================
    // NAVEGACIÓN ADMINISTRATIVA
    // ==========================================

    async function cambiarSeccion(nombre) {

        if (
            !Object.prototype.hasOwnProperty.call(
                TITULOS,
                nombre
            ) ||
            !accesoAutorizado ||
            operacionActiva
        ) return;

        seccionActual = nombre;

        document.querySelectorAll(
            ".admin-seccion"
        ).forEach(seccion => {

            seccion.hidden =
                seccion.id !== `seccion-${nombre}`;
        });

        document.querySelectorAll(
            ".admin-menu-btn[data-seccion]"
        ).forEach(boton => {

            const activo =
                boton.dataset.seccion === nombre;

            boton.classList.toggle("activo", activo);

            if (activo) {

                boton.setAttribute(
                    "aria-current",
                    "page"
                );

            } else {

                boton.removeAttribute("aria-current");
            }
        });

        texto("admin-titulo", TITULOS[nombre]);

        cerrarMenu();

        $("contenido").focus();

        await cargarSeccionActual();
    }

    async function cargarSeccionActual() {

        if (!accesoAutorizado) return;

        const version = ++versionCarga;

        const seccion = seccionActual;

        const vigente = () =>
            version === versionCarga &&
            accesoAutorizado;

        const nodoSeccion = $(`seccion-${seccion}`);

        nodoSeccion.setAttribute("aria-busy", "true");

        mensajeGeneral("Cargando información...");

        try {

            switch (seccion) {

                case "dashboard": {

                    const datos = await solicitar(
                        "/dashboard"
                    );

                    if (vigente()) {
                        renderizarDashboard(datos);
                    }

                    break;
                }

                case "productos":
                case "inventario": {

                    const [lista, cats] =
                        await Promise.all([
                            solicitar("/productos"),
                            solicitar("/categorias")
                        ]);

                    if (!vigente()) break;

                    productos = exigirLista(lista);
                    categorias = exigirLista(cats);

                    actualizarCategorias();

                    renderizarProductos();
                    renderizarInventario();

                    break;
                }

                case "pedidos": {

                    const datos = await solicitar(
                        "/pedidos"
                    );

                    if (vigente()) {

                        pedidos = exigirLista(datos);

                        renderizarPedidos();
                    }

                    break;
                }

                case "usuarios": {

                    const datos = await solicitar(
                        "/usuarios"
                    );

                    if (vigente()) {

                        usuarios = exigirLista(datos);

                        renderizarUsuarios();
                    }

                    break;
                }

                case "cupones": {

                    const datos = await solicitar(
                        "/cupones"
                    );

                    if (vigente()) {

                        cupones = exigirLista(datos);

                        renderizarCupones();
                    }

                    break;
                }

                case "reportes":

                    await cargarReporte(vigente);

                    break;
            }

            if (vigente()) {
                mensajeGeneral("");
            }

        } catch (error) {

            if (vigente()) {

                mensajeGeneral(
                    error.message,
                    "error"
                );
            }

        } finally {

            nodoSeccion.removeAttribute("aria-busy");
        }
    }

    // ==========================================
    // MENÚ RESPONSIVE
    // ==========================================

    function abrirMenu() {

        if (window.innerWidth > 900) return;

        $("admin-sidebar").classList.add("activo");

        document.body.classList.add(
            "admin-menu-abierto"
        );

        $("admin-menu-toggle").setAttribute(
            "aria-expanded",
            "true"
        );

        $("admin-menu-toggle").setAttribute(
            "aria-label",
            "Cerrar menú"
        );

        $("admin-sidebar")
            .querySelector(".admin-menu-btn.activo")
            ?.focus();
    }

    function cerrarMenu(devolverFoco = false) {

        $("admin-sidebar").classList.remove("activo");

        document.body.classList.remove(
            "admin-menu-abierto"
        );

        $("admin-menu-toggle").setAttribute(
            "aria-expanded",
            "false"
        );

        $("admin-menu-toggle").setAttribute(
            "aria-label",
            "Abrir menú"
        );

        if (
            devolverFoco &&
            window.innerWidth <= 900
        ) {
            $("admin-menu-toggle").focus();
        }
    }

    function alternarMenu() {

        if (
            $("admin-sidebar").classList.contains(
                "activo"
            )
        ) {

            cerrarMenu(true);

        } else {

            abrirMenu();
        }
    }

    // ==========================================
    // CONSTRUCCIÓN SEGURA DE TABLAS
    // ==========================================

    function filaTabla(tabla, ...valores) {

        const fila = document.createElement("tr");

        valores.forEach(dato => {

            const celda = document.createElement("td");

            if (dato instanceof Node) {

                celda.append(dato);

            } else {

                celda.textContent = dato ?? "—";
            }

            fila.append(celda);
        });

        tabla.append(fila);
    }

    function tablaVacia(tabla, columnas, contenido) {

        tabla.replaceChildren();

        const fila = document.createElement("tr");

        const celda = elemento(
            "td",
            "admin-vacio",
            contenido
        );

        celda.colSpan = columnas;

        fila.append(celda);

        tabla.append(fila);
    }

    // ==========================================
    // ETIQUETAS DE ESTADO
    // ==========================================

    function etiquetaEstado(contenido, clase) {

        return elemento(
            "span",
            `admin-estado ${clase}`,
            contenido
        );
    }

    function estadoStock(stock) {

        if (stock === 0) return "agotado";

        if (stock <= STOCK_BAJO) return "bajo";

        return "disponible";
    }

    function etiquetaStock(stock) {

        const estado = estadoStock(stock);

        const nombres = {
            agotado: "Agotado",
            bajo: "Stock bajo",
            disponible: "Disponible"
        };

        return etiquetaEstado(
            nombres[estado],
            estado
        );
    }

    function etiquetaPedido(estado) {

        const clases = {
            "Confirmado": "confirmado",
            "En preparación": "preparacion",
            "Enviado": "enviado",
            "Entregado": "entregado",
            "Cancelado": "cancelado"
        };

        return etiquetaEstado(
            estado,
            clases[estado] || "inactivo"
        );
    }

    // ==========================================
    // GRÁFICAS ADMINISTRATIVAS
    // ==========================================

    function graficoBarras(id, datos, formato = cantidad) {

        const contenedor = $(id);

        contenedor.replaceChildren();

        if (!datos.length) {

            contenedor.append(
                elemento(
                    "p",
                    "admin-vacio",
                    "No hay información disponible."
                )
            );

            return;
        }

        const maximo = datos.reduce(
            (max, item) =>
                Math.max(max, Number(item.valor) || 0),
            1
        );

        datos.forEach(item => {

            const fila = elemento(
                "div",
                "admin-grafico-fila"
            );

            const etiqueta = elemento(
                "span",
                "admin-grafico-etiqueta",
                item.nombre
            );

            const pista = elemento(
                "div",
                "admin-grafico-pista"
            );

            const barra = elemento(
                "div",
                "admin-grafico-barra"
            );

            const porcentaje = Math.max(
                0,
                Math.min(
                    100,
                    Number(item.valor) / maximo * 100
                )
            );

            barra.style.width = `${porcentaje}%`;

            pista.setAttribute("aria-hidden", "true");

            const resultado = elemento(
                "span",
                "admin-grafico-valor",
                formato(item.valor)
            );

            pista.append(barra);

            fila.append(
                etiqueta,
                pista,
                resultado
            );

            contenedor.append(fila);
        });
    }

    // ==========================================
    // DASHBOARD
    // ==========================================

    function renderizarDashboard(datos) {

        texto(
            "total-productos",
            cantidad(datos.totalProductos)
        );

        texto(
            "total-stock",
            cantidad(datos.totalStock)
        );

        texto(
            "total-pedidos",
            cantidad(datos.totalPedidos)
        );

        texto(
            "total-ventas",
            dinero(datos.totalVentas)
        );

        texto(
            "total-clientes",
            cantidad(datos.totalClientes)
        );

        texto(
            "total-agotados",
            cantidad(datos.totalAgotados)
        );

        texto(
            "total-cupones",
            cantidad(datos.totalCupones)
        );

        texto(
            "valor-inventario",
            dinero(datos.valorInventario)
        );

        graficoBarras(
            "grafico-inventario",
            exigirLista(datos.inventario).map(p => ({
                nombre: p.nombre,
                valor: p.stock
            }))
        );

        graficoBarras(
            "grafico-pedidos",
            exigirLista(datos.estadosPedidos).map(p => ({
                nombre: p.estado,
                valor: p.cantidad
            }))
        );

        renderizarAlertas(
            exigirLista(datos.alertas)
        );

        renderizarPedidosRecientes(
            exigirLista(datos.pedidosRecientes)
        );
    }

    function renderizarAlertas(lista) {

        const contenedor = $("alertas-inventario");

        contenedor.replaceChildren();

        if (!lista.length) {

            contenedor.append(
                elemento(
                    "div",
                    "admin-alerta exito",
                    "Todos los productos tienen existencias suficientes."
                )
            );

            return;
        }

        [...lista]
            .sort((a, b) => a.stock - b.stock)
            .forEach(producto => {

                const alerta = elemento(
                    "div",
                    producto.stock === 0
                        ? "admin-alerta agotado"
                        : "admin-alerta",
                    producto.stock === 0
                        ? `${producto.nombre}: producto agotado.`
                        : `${producto.nombre}: quedan ${producto.stock} unidades.`
                );

                contenedor.append(alerta);
            });
    }

    function renderizarPedidosRecientes(lista) {

        const tabla = $("tabla-pedidos-recientes");

        tabla.replaceChildren();

        if (!lista.length) {

            tablaVacia(
                tabla,
                5,
                "Todavía no hay pedidos registrados."
            );

            return;
        }

        lista.forEach(pedido => {

            filaTabla(
                tabla,
                pedido.id,
                pedido.cliente?.nombre,
                fecha(pedido.fecha),
                dinero(pedido.total),
                etiquetaPedido(pedido.estado)
            );
        });
    }

    // ==========================================
    // CATEGORÍAS DE PRODUCTOS
    // ==========================================

    function actualizarCategorias() {

        const filtro = $("filtro-categoria-admin");

        const categoriaProducto = $("producto-categoria");

        const seleccion = filtro.value;

        filtro.replaceChildren(
            new Option("Todas", "")
        );

        categoriaProducto.replaceChildren(
            new Option("Seleccionar categoría", "")
        );

        categorias.forEach(categoria => {

            filtro.add(
                new Option(categoria, categoria)
            );

            categoriaProducto.add(
                new Option(categoria, categoria)
            );
        });

        if (categorias.includes(seleccion)) {

            filtro.value = seleccion;
        }
    }

    // ==========================================
    // IMÁGENES DE PRODUCTOS
    // ==========================================

    function imagenProducto(producto) {

        const imagen = document.createElement("img");

        const rutaValida =
            typeof producto.imagen === "string" &&
            /^\/assets\/img\/[\w-][\w.-]*\.(jpg|jpeg|png|webp|svg|avif|gif)$/i
                .test(producto.imagen);

        imagen.src = rutaValida
            ? producto.imagen
            : IMAGEN_DEFAULT;

        imagen.alt = producto.nombre;

        imagen.loading = "lazy";

        imagen.addEventListener("error", () => {

            if (
                imagen.getAttribute("src") !==
                IMAGEN_DEFAULT
            ) {

                imagen.src = IMAGEN_DEFAULT;
            }

        }, { once: true });

        return imagen;
    }

    // ==========================================
    // GESTIÓN DE PRODUCTOS
    // ==========================================

    function renderizarProductos() {

        const tabla = $("tabla-productos");

        const busqueda = valor("buscar-producto-admin");

        const categoria = valor(
            "filtro-categoria-admin"
        );

        const filtrados = productos.filter(p => {

            return (
                coincide(
                    busqueda,
                    p.id,
                    p.nombre,
                    p.categoria,
                    p.coleccion
                ) &&
                (!categoria || p.categoria === categoria)
            );
        });

        tabla.replaceChildren();

        if (!filtrados.length) {

            tablaVacia(
                tabla,
                9,
                "No se encontraron productos."
            );

            return;
        }

        filtrados.forEach(producto => {

            const editar = botonAccion(
                "Editar",
                "admin-btn-editar",
                () => abrirProducto(producto)
            );

            const eliminar = botonAccion(
                "Eliminar",
                "admin-btn-eliminar",
                () => eliminarProducto(producto)
            );

            filaTabla(
                tabla,
                producto.id,
                imagenProducto(producto),
                producto.nombre,
                producto.categoria,
                producto.coleccion,
                dinero(producto.precio),
                cantidad(producto.stock),
                etiquetaEstado(
                    producto.destacado ? "Sí" : "No",
                    producto.destacado
                        ? "activo"
                        : "inactivo"
                ),
                acciones(editar, eliminar)
            );
        });
    }

    // ==========================================
    // CONTROL DE MODALES
    // ==========================================

    function abrirModal(id) {

        if (!accesoAutorizado) return;

        const modal = $(id);

        if (!modal.open) {

            modal.showModal();
        }
    }

    function cerrarModal(id) {

        if (operacionActiva) return;

        if ($(id).open) {

            $(id).close();
        }
    }

    // ==========================================
    // ABRIR FORMULARIO DE PRODUCTO
    // ==========================================

    function abrirProducto(producto = null) {

        $("form-producto").reset();

        mensaje("mensaje-producto");

        productoEdicion = producto
            ? { ...producto }
            : null;

        texto(
            "titulo-modal-producto",
            producto
                ? "Editar producto"
                : "Registrar producto"
        );

        asignar(
            "producto-id",
            producto?.id
        );

        asignar(
            "producto-nombre",
            producto?.nombre
        );

        asignar(
            "producto-categoria",
            producto?.categoria
        );

        asignar(
            "producto-coleccion",
            producto?.coleccion
        );

        asignar(
            "producto-descripcion",
            producto?.descripcion
        );

        asignar(
            "producto-precio",
            producto?.precio
        );

        asignar(
            "producto-stock",
            producto?.stock ?? 0
        );

        asignar(
            "producto-imagen",
            producto?.imagen
        );

        $("producto-destacado").checked =
            producto?.destacado === true;

        abrirModal("modal-producto");
    }

    // ==========================================
    // GUARDAR PRODUCTO
    // ==========================================

    async function guardarProducto(evento) {

        evento.preventDefault();

        const formulario = evento.currentTarget;

        if (!formulario.reportValidity()) return;

        const datos = {
            nombre: valor("producto-nombre"),
            categoria: valor("producto-categoria"),
            coleccion: valor("producto-coleccion"),
            descripcion: valor("producto-descripcion"),
            precio: numero("producto-precio"),
            stock: numero("producto-stock"),
            imagen: valor("producto-imagen"),
            destacado: $("producto-destacado").checked
        };

        if (
            !datos.nombre ||
            !datos.descripcion ||
            !datos.categoria ||
            !datos.coleccion ||
            !enteroValido(
                datos.precio,
                1,
                100000000
            ) ||
            !enteroValido(
                datos.stock,
                0,
                1000000
            )
        ) {

            mensaje(
                "mensaje-producto",
                "Completa correctamente todos los campos.",
                "error"
            );

            return;
        }

        if (
            datos.imagen &&
            !/^\/assets\/img\/[\w-][\w.-]*\.(jpg|jpeg|png|webp|svg|avif|gif)$/i
                .test(datos.imagen)
        ) {

            mensaje(
                "mensaje-producto",
                "Utiliza una ruta válida dentro de /assets/img/.",
                "error"
            );

            return;
        }

        const edicion = productoEdicion;

        if (edicion) {

            datos.stockAnterior = edicion.stock;
        }

        await ejecutarOperacion(
            formulario,
            "mensaje-producto",
            async () => {

                const respuesta = await solicitar(
                    edicion
                        ? `/productos/${encodeURIComponent(edicion.id)}`
                        : "/productos",
                    edicion ? "PUT" : "POST",
                    datos
                );

                $("modal-producto").close();

                productoEdicion = null;

                await cargarSeccionActual();

                if (accesoAutorizado) {

                    mensajeGeneral(
                        respuesta.mensaje,
                        "exito"
                    );
                }
            }
        );
    }

    // ==========================================
    // ELIMINAR PRODUCTO
    // ==========================================

    async function eliminarProducto(producto) {

        if (
            !window.confirm(
                `¿Deseas eliminar "${producto.nombre}"? ` +
                "Esta acción no se puede deshacer."
            )
        ) return;

        await ejecutarOperacion(
            null,
            "admin-mensaje",
            async () => {

                const respuesta = await solicitar(
                    `/productos/${encodeURIComponent(producto.id)}`,
                    "DELETE",
                    {}
                );

                await cargarSeccionActual();

                if (accesoAutorizado) {

                    mensajeGeneral(
                        respuesta.mensaje,
                        "exito"
                    );
                }
            }
        );
    }

    // ==========================================
    // GESTIÓN DE INVENTARIO
    // ==========================================

    function renderizarInventario() {

        const tabla = $("tabla-inventario");

        const busqueda = valor("buscar-inventario");

        const filtro = valor("filtro-stock");

        const filtrados = productos.filter(p => {

            return (
                coincide(
                    busqueda,
                    p.nombre,
                    p.categoria,
                    p.id
                ) &&
                (
                    !filtro ||
                    estadoStock(p.stock) === filtro
                )
            );
        });

        tabla.replaceChildren();

        if (!filtrados.length) {

            tablaVacia(
                tabla,
                6,
                "No se encontraron productos en el inventario."
            );

            return;
        }

        filtrados.forEach(producto => {

            const actualizar = botonAccion(
                "Actualizar stock",
                "admin-btn-editar",
                () => abrirStock(producto)
            );

            filaTabla(
                tabla,
                producto.nombre,
                cantidad(producto.stock),
                dinero(producto.precio),
                dinero(
                    producto.precio * producto.stock
                ),
                etiquetaStock(producto.stock),
                acciones(actualizar)
            );
        });
    }

    // ==========================================
    // ABRIR FORMULARIO DE STOCK
    // ==========================================

    function abrirStock(producto) {

        $("form-stock").reset();

        mensaje("mensaje-stock");

        productoInventario = { ...producto };

        asignar(
            "stock-producto-id",
            producto.id
        );

        texto(
            "stock-producto-nombre",
            `${producto.nombre} — Stock actual: ${producto.stock}`
        );

        asignar(
            "stock-nuevo",
            producto.stock
        );

        abrirModal("modal-stock");
    }

    // ==========================================
    // GUARDAR INVENTARIO
    // ==========================================

    async function guardarStock(evento) {

        evento.preventDefault();

        const formulario = evento.currentTarget;

        if (
            !productoInventario ||
            !formulario.reportValidity()
        ) return;

        const stock = numero("stock-nuevo");

        if (!enteroValido(stock, 0, 1000000)) {

            mensaje(
                "mensaje-stock",
                "Ingresa una cantidad entera válida.",
                "error"
            );

            return;
        }

        const producto = productoInventario;

        await ejecutarOperacion(
            formulario,
            "mensaje-stock",
            async () => {

                const respuesta = await solicitar(
                    `/productos/${encodeURIComponent(producto.id)}/stock`,
                    "PATCH",
                    {
                        stock,
                        stockAnterior: producto.stock
                    }
                );

                $("modal-stock").close();

                productoInventario = null;

                await cargarSeccionActual();

                if (accesoAutorizado) {

                    mensajeGeneral(
                        respuesta.mensaje,
                        "exito"
                    );
                }
            }
        );
    }

    // ==========================================
    // GESTIÓN DE PEDIDOS
    // ==========================================

    function renderizarPedidos() {

        const tabla = $("tabla-pedidos");

        const busqueda = valor("buscar-pedido");

        const estado = valor("filtro-estado-pedido");

        const filtrados = pedidos.filter(p => {

            return (
                coincide(
                    busqueda,
                    p.id,
                    p.cliente?.nombre,
                    p.cliente?.correo
                ) &&
                (!estado || p.estado === estado)
            );

        }).sort((a, b) =>

            String(b.fecha).localeCompare(
                String(a.fecha)
            )
        );

        tabla.replaceChildren();

        if (!filtrados.length) {

            tablaVacia(
                tabla,
                7,
                "No se encontraron pedidos."
            );

            return;
        }

        filtrados.forEach(pedido => {

            const ver = botonAccion(
                "Ver pedido",
                "admin-btn-ver",
                () => abrirPedido(pedido)
            );

            filaTabla(
                tabla,
                pedido.id,
                fecha(pedido.fecha),
                pedido.cliente?.nombre,
                pedido.metodoPago,
                dinero(pedido.total),
                etiquetaPedido(pedido.estado),
                acciones(ver)
            );
        });
    }

    // ==========================================
    // DETALLE DE PEDIDOS
    // ==========================================

    function lineaDetalle(contenedor, titulo, dato) {

        const linea = elemento(
            "div",
            "admin-detalle-linea"
        );

        linea.append(
            elemento("strong", "", titulo),
            elemento("span", "", dato ?? "—")
        );

        contenedor.append(linea);
    }

    function abrirPedido(pedido) {

        $("form-estado-pedido").reset();

        mensaje("mensaje-pedido-admin");

        pedidoEdicion = { ...pedido };

        asignar("pedido-id", pedido.id);

        const detalle = $("detalle-pedido-admin");

        detalle.replaceChildren();

        lineaDetalle(detalle, "Pedido", pedido.id);

        lineaDetalle(
            detalle,
            "Fecha",
            fecha(pedido.fecha)
        );

        lineaDetalle(
            detalle,
            "Cliente",
            pedido.cliente?.nombre
        );

        lineaDetalle(
            detalle,
            "Correo",
            pedido.cliente?.correo
        );

        lineaDetalle(
            detalle,
            "Teléfono",
            pedido.cliente?.telefono
        );

        lineaDetalle(
            detalle,
            "Ciudad",
            pedido.cliente?.ciudad
        );

        lineaDetalle(
            detalle,
            "Dirección",
            pedido.cliente?.direccion
        );

        lineaDetalle(
            detalle,
            "Método de pago",
            pedido.metodoPago
        );

        detalle.append(
            elemento("h3", "", "Productos comprados")
        );

        exigirLista(pedido.productos).forEach(item => {

            lineaDetalle(
                detalle,
                `${item.nombre} × ${item.cantidad}`,
                dinero(item.importe)
            );
        });

        lineaDetalle(
            detalle,
            "Subtotal",
            dinero(pedido.subtotal)
        );

        lineaDetalle(
            detalle,
            "Cupón",
            pedido.cupon || "No aplicado"
        );

        lineaDetalle(
            detalle,
            "Descuento",
            dinero(pedido.descuento)
        );

        lineaDetalle(
            detalle,
            "Envío",
            dinero(pedido.envio)
        );

        lineaDetalle(
            detalle,
            "Total",
            dinero(pedido.total)
        );

        lineaDetalle(
            detalle,
            "Estado del pago",
            pedido.pago || "Simulado"
        );

        const selector = $("pedido-nuevo-estado");

        const permitidos = [
            pedido.estado,
            ...(TRANSICIONES[pedido.estado] || [])
        ];

        [...selector.options].forEach(opcion => {

            opcion.disabled = !permitidos.includes(
                opcion.value
            );
        });

        selector.value = pedido.estado;

        const finalizado =
            pedido.estado === "Entregado" ||
            pedido.estado === "Cancelado";

        selector.disabled = finalizado;

        $("form-estado-pedido")
            .querySelector('[type="submit"]')
            .disabled = finalizado;

        if (finalizado) {

            mensaje(
                "mensaje-pedido-admin",
                "Este pedido se encuentra finalizado."
            );
        }

        abrirModal("modal-pedido");
    }

    // ==========================================
    // ACTUALIZAR ESTADO DEL PEDIDO
    // ==========================================

    async function guardarEstadoPedido(evento) {

        evento.preventDefault();

        if (!pedidoEdicion) return;

        const pedido = pedidoEdicion;

        const estado = valor("pedido-nuevo-estado");

        if (estado === pedido.estado) {

            cerrarModal("modal-pedido");

            return;
        }

        if (
            !TRANSICIONES[pedido.estado]?.includes(
                estado
            )
        ) {

            mensaje(
                "mensaje-pedido-admin",
                "Cambio de estado no permitido.",
                "error"
            );

            return;
        }

        if (
            estado === "Cancelado" &&
            !window.confirm(
                "¿Deseas cancelar este pedido? " +
                "Las unidades compradas regresarán al inventario."
            )
        ) return;

        await ejecutarOperacion(
            evento.currentTarget,
            "mensaje-pedido-admin",
            async () => {

                const respuesta = await solicitar(
                    `/pedidos/${encodeURIComponent(pedido.id)}/estado`,
                    "PATCH",
                    { estado }
                );

                $("modal-pedido").close();

                pedidoEdicion = null;

                await cargarSeccionActual();

                if (accesoAutorizado) {

                    mensajeGeneral(
                        respuesta.mensaje,
                        "exito"
                    );
                }
            }
        );
    }

    // ==========================================
    // GESTIÓN DE USUARIOS
    // ==========================================

    function renderizarUsuarios() {

        const tabla = $("tabla-usuarios");

        const busqueda = valor("buscar-usuario");

        const rol = valor("filtro-rol");

        const filtrados = usuarios.filter(usuario => {

            return (
                coincide(
                    busqueda,
                    usuario.nombre,
                    usuario.correo
                ) &&
                (!rol || usuario.rol === rol)
            );
        });

        tabla.replaceChildren();

        if (!filtrados.length) {

            tablaVacia(
                tabla,
                5,
                "No se encontraron usuarios."
            );

            return;
        }

        filtrados.forEach(usuario => {

            const propioUsuario =
                String(usuario.id) ===
                String(administrador?.id);

            const editar = botonAccion(
                propioUsuario
                    ? "Tu cuenta"
                    : "Cambiar rol",
                "admin-btn-editar",
                () => abrirUsuario(usuario),
                propioUsuario
            );

            filaTabla(
                tabla,
                usuario.nombre,
                usuario.correo,
                etiquetaEstado(
                    usuario.rol === "admin"
                        ? "Administrador"
                        : "Cliente",
                    usuario.rol === "admin"
                        ? "administrador"
                        : "cliente"
                ),
                fecha(usuario.fechaRegistro),
                acciones(editar)
            );
        });
    }

    // ==========================================
    // ABRIR FORMULARIO DE USUARIO
    // ==========================================

    function abrirUsuario(usuario) {

        if (
            String(usuario.id) ===
            String(administrador?.id)
        ) return;

        $("form-rol-usuario").reset();

        mensaje("mensaje-usuario-admin");

        usuarioEdicion = { ...usuario };

        asignar("usuario-id", usuario.id);

        texto(
            "usuario-nombre-admin",
            `${usuario.nombre} — ${usuario.correo}`
        );

        asignar(
            "usuario-nuevo-rol",
            usuario.rol
        );

        abrirModal("modal-usuario");
    }

    // ==========================================
    // ACTUALIZAR ROL
    // ==========================================

    async function guardarRol(evento) {

        evento.preventDefault();

        if (!usuarioEdicion) return;

        const usuario = usuarioEdicion;

        const rol = valor("usuario-nuevo-rol");

        if (!["admin", "cliente"].includes(rol)) {

            mensaje(
                "mensaje-usuario-admin",
                "Rol inválido.",
                "error"
            );

            return;
        }

        if (rol === usuario.rol) {

            cerrarModal("modal-usuario");

            return;
        }

        if (
            !window.confirm(
                `¿Deseas asignar el rol "${rol}" ` +
                `a ${usuario.nombre}?`
            )
        ) return;

        await ejecutarOperacion(
            evento.currentTarget,
            "mensaje-usuario-admin",
            async () => {

                const respuesta = await solicitar(
                    `/usuarios/${encodeURIComponent(usuario.id)}/rol`,
                    "PATCH",
                    { rol }
                );

                $("modal-usuario").close();

                usuarioEdicion = null;

                await cargarSeccionActual();

                if (accesoAutorizado) {

                    mensajeGeneral(
                        respuesta.mensaje,
                        "exito"
                    );
                }
            }
        );
    }

    // ==========================================
    // GESTIÓN DE CUPONES
    // ==========================================

    function renderizarCupones() {

        const tabla = $("tabla-cupones");

        tabla.replaceChildren();

        if (!cupones.length) {

            tablaVacia(
                tabla,
                4,
                "No hay cupones registrados."
            );

            return;
        }

        cupones.forEach(cupon => {

            const editar = botonAccion(
                "Editar",
                "admin-btn-editar",
                () => abrirCupon(cupon)
            );

            const cambiarEstado = botonAccion(
                cupon.activo
                    ? "Desactivar"
                    : "Activar",
                cupon.activo
                    ? "admin-btn-eliminar"
                    : "admin-btn-editar",
                () => alternarCupon(cupon)
            );

            filaTabla(
                tabla,
                cupon.codigo,
                `${cupon.descuento}%`,
                etiquetaEstado(
                    cupon.activo
                        ? "Activo"
                        : "Inactivo",
                    cupon.activo
                        ? "activo"
                        : "inactivo"
                ),
                acciones(editar, cambiarEstado)
            );
        });
    }

    // ==========================================
    // ABRIR FORMULARIO DE CUPÓN
    // ==========================================

    function abrirCupon(cupon = null) {

        $("form-cupon").reset();

        mensaje("mensaje-cupon-admin");

        texto(
            "titulo-modal-cupon",
            cupon
                ? "Editar cupón"
                : "Registrar cupón"
        );

        asignar(
            "cupon-codigo-original",
            cupon?.codigo
        );

        asignar(
            "cupon-codigo",
            cupon?.codigo
        );

        asignar(
            "cupon-descuento",
            cupon?.descuento ?? 10
        );

        $("cupon-activo").checked =
            cupon ? cupon.activo === true : true;

        abrirModal("modal-cupon");
    }

    // ==========================================
    // GUARDAR CUPÓN
    // ==========================================

    async function guardarCupon(evento) {

        evento.preventDefault();

        const formulario = evento.currentTarget;

        if (!formulario.reportValidity()) return;

        const original = valor(
            "cupon-codigo-original"
        );

        const datos = {
            codigo: valor("cupon-codigo").toUpperCase(),
            descuento: numero("cupon-descuento"),
            activo: $("cupon-activo").checked
        };

        if (
            !/^[A-Z0-9_-]{1,30}$/.test(datos.codigo) ||
            !enteroValido(datos.descuento, 0, 100)
        ) {

            mensaje(
                "mensaje-cupon-admin",
                "Código o porcentaje de descuento inválido.",
                "error"
            );

            return;
        }

        await ejecutarOperacion(
            formulario,
            "mensaje-cupon-admin",
            async () => {

                const respuesta = await solicitar(
                    original
                        ? `/cupones/${encodeURIComponent(original)}`
                        : "/cupones",
                    original ? "PUT" : "POST",
                    datos
                );

                $("modal-cupon").close();

                await cargarSeccionActual();

                if (accesoAutorizado) {

                    mensajeGeneral(
                        respuesta.mensaje,
                        "exito"
                    );
                }
            }
        );
    }

    // ==========================================
    // ACTIVAR O DESACTIVAR CUPÓN
    // ==========================================

    async function alternarCupon(cupon) {

        const activo = !cupon.activo;

        if (
            !window.confirm(
                `¿Deseas ${activo ? "activar" : "desactivar"} ` +
                `el cupón ${cupon.codigo}?`
            )
        ) return;

        await ejecutarOperacion(
            null,
            "admin-mensaje",
            async () => {

                const respuesta = await solicitar(
                    `/cupones/${encodeURIComponent(cupon.codigo)}`,
                    "PUT",
                    {
                        codigo: cupon.codigo,
                        descuento: cupon.descuento,
                        activo
                    }
                );

                await cargarSeccionActual();

                if (accesoAutorizado) {

                    mensajeGeneral(
                        respuesta.mensaje,
                        "exito"
                    );
                }
            }
        );
    }

    // ==========================================
    // REPORTES COMERCIALES
    // ==========================================

    async function cargarReporte(vigente) {

        const desde = valor("fecha-desde");

        const hasta = valor("fecha-hasta");

        reporteActual = null;

        periodoReporte = null;

        $("exportar-reporte").disabled = true;

        if (desde && hasta && desde > hasta) {

            throw new Error(
                "La fecha inicial no puede superar la fecha final."
            );
        }

        const parametros = new URLSearchParams();

        if (desde) parametros.set("desde", desde);

        if (hasta) parametros.set("hasta", hasta);

        const datos = await solicitar(
            `/reportes?${parametros.toString()}`
        );

        if (!vigente()) return;

        reporteActual = datos;

        periodoReporte = { desde, hasta };

        renderizarReporte(datos);

        $("exportar-reporte").disabled = false;
    }

    function renderizarReporte(datos) {

        texto(
            "reporte-ventas",
            dinero(datos.ventas)
        );

        texto(
            "reporte-pedidos",
            cantidad(datos.pedidos)
        );

        texto(
            "reporte-unidades",
            cantidad(datos.unidades)
        );

        texto(
            "reporte-promedio",
            dinero(datos.promedio)
        );

        const lista = exigirLista(datos.productos);

        graficoBarras(
            "grafico-ventas",
            lista.map(producto => ({
                nombre: producto.nombre,
                valor: producto.unidades
            }))
        );

        const tabla = $("tabla-reportes");

        tabla.replaceChildren();

        if (!lista.length) {

            tablaVacia(
                tabla,
                3,
                "No hay ventas registradas en este período."
            );

            return;
        }

        lista.forEach(producto => {

            filaTabla(
                tabla,
                producto.nombre,
                cantidad(producto.unidades),
                dinero(producto.importe)
            );
        });
    }

    // ==========================================
    // EXPORTAR REPORTES CSV
    // ==========================================

    function celdaCSV(dato) {

        let contenido = String(dato ?? "");

        // Evitar interpretación como fórmula
        // en programas de hojas de cálculo.

        if (/^[\s]*[=+\-@]/.test(contenido)) {

            contenido = "'" + contenido;
        }

        contenido = contenido.replace(/"/g, '""');

        return `"${contenido}"`;
    }

    function exportarReporte() {

        if (
            !reporteActual ||
            !periodoReporte ||
            !accesoAutorizado
        ) {

            mensajeGeneral(
                "Primero genera un reporte.",
                "error"
            );

            return;
        }

        if (
            periodoReporte.desde !== valor("fecha-desde") ||
            periodoReporte.hasta !== valor("fecha-hasta")
        ) {

            mensajeGeneral(
                "Genera nuevamente el reporte con las fechas seleccionadas.",
                "error"
            );

            return;
        }

        const filas = [

            ["OLYMPO*GIRLS - Reporte comercial"],

            [
                "Fecha inicial",
                periodoReporte.desde || "Sin límite"
            ],

            [
                "Fecha final",
                periodoReporte.hasta || "Sin límite"
            ],

            [
                "Ventas simuladas COP",
                reporteActual.ventas
            ],

            [
                "Pedidos",
                reporteActual.pedidos
            ],

            [
                "Unidades vendidas",
                reporteActual.unidades
            ],

            [
                "Promedio por pedido COP",
                reporteActual.promedio
            ],

            [],

            [
                "Producto",
                "Unidades vendidas",
                "Importe bruto COP"
            ],

            ...reporteActual.productos.map(p => [
                p.nombre,
                p.unidades,
                p.importe
            ])
        ];

        const contenido = "\uFEFF" + filas.map(

            fila => fila.map(celdaCSV).join(";")

        ).join("\r\n");

        const archivo = new Blob(
            [contenido],
            {
                type: "text/csv;charset=utf-8;"
            }
        );

        const url = URL.createObjectURL(archivo);

        const enlace = document.createElement("a");

        enlace.href = url;

        enlace.download =
            `OLYMPO-GIRLS-reporte-${new Date()
                .toISOString()
                .slice(0, 10)}.csv`;

        document.body.append(enlace);

        enlace.click();

        enlace.remove();

        setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );

        mensajeGeneral(
            "Archivo CSV generado.",
            "exito"
        );
    }

    // ==========================================
    // CERRAR SESIÓN ADMINISTRATIVA
    // ==========================================

    async function cerrarSesionAdmin() {

        if (operacionActiva) return;

        if (
            !window.confirm(
                "¿Deseas cerrar la sesión administrativa?"
            )
        ) return;

        operacionActiva = true;

        $("admin-cerrar-sesion").disabled = true;

        try {

            const respuesta = await fetch(
                "/api/usuarios/logout",
                {
                    method: "POST",
                    credentials: "same-origin",
                    cache: "no-store",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({})
                }
            );

            if (!respuesta.ok) {

                throw new Error(
                    "No fue posible cerrar la sesión."
                );
            }

            bloquearAcceso("Sesión cerrada.");

            window.location.replace(
                "/pages/login.html"
            );

        } catch (error) {

            mensajeGeneral(
                error.message,
                "error"
            );

        } finally {

            operacionActiva = false;

            $("admin-cerrar-sesion").disabled = false;
        }
    }

    // ==========================================
    // CONFIGURACIÓN DE FORMULARIOS
    // ==========================================

    function configurarFormularios() {

        // Ajustar restricciones a las del servidor.

        $("producto-precio").min = "1";

        $("producto-precio").max = "100000000";

        $("producto-stock").max = "1000000";

        $("stock-nuevo").max = "1000000";

        // Compatibilidad con la validación HTML moderna.

        $("cupon-codigo").setAttribute(
            "pattern",
            "[A-Za-z0-9_\\-]{1,30}"
        );

        $("cupon-codigo").addEventListener(
            "input",
            evento => {

                evento.target.value =
                    evento.target.value.toUpperCase();
            }
        );

        // Asociar títulos accesibles a los modales.

        document.querySelectorAll(
            ".admin-modal"
        ).forEach(modal => {

            const titulo = modal.querySelector("h2");

            if (titulo) {

                if (!titulo.id) {

                    titulo.id = `${modal.id}-titulo`;
                }

                modal.setAttribute(
                    "aria-labelledby",
                    titulo.id
                );
            }

            modal.addEventListener("cancel", evento => {

                if (operacionActiva) {

                    evento.preventDefault();
                }
            });
        });

        $("form-producto").addEventListener(
            "submit",
            guardarProducto
        );

        $("form-stock").addEventListener(
            "submit",
            guardarStock
        );

        $("form-estado-pedido").addEventListener(
            "submit",
            guardarEstadoPedido
        );

        $("form-rol-usuario").addEventListener(
            "submit",
            guardarRol
        );

        $("form-cupon").addEventListener(
            "submit",
            guardarCupon
        );

        document.querySelectorAll(
            "[data-cerrar-modal]"
        ).forEach(boton => {

            boton.addEventListener("click", () => {

                cerrarModal(
                    boton.dataset.cerrarModal
                );
            });
        });
    }

    // ==========================================
    // CONFIGURACIÓN DE EVENTOS
    // ==========================================

    function configurarEventos() {

        // Navegación.

        document.querySelectorAll(
            ".admin-menu-btn[data-seccion]"
        ).forEach(boton => {

            boton.addEventListener("click", () => {

                cambiarSeccion(
                    boton.dataset.seccion
                );
            });
        });

        // Menú responsive.

        $("admin-menu-toggle").addEventListener(
            "click",
            alternarMenu
        );

        document.addEventListener("click", evento => {

            const sidebar = $("admin-sidebar");

            const toggle = $("admin-menu-toggle");

            if (
                window.innerWidth <= 900 &&
                sidebar.classList.contains("activo") &&
                !sidebar.contains(evento.target) &&
                !toggle.contains(evento.target)
            ) {

                cerrarMenu(true);
            }
        });

        document.addEventListener("keydown", evento => {

            if (
                evento.key === "Escape" &&
                $("admin-sidebar")
                    .classList.contains("activo")
            ) {

                cerrarMenu(true);
            }
        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 900) {

                cerrarMenu();
            }
        });

        // Dashboard.

        $("actualizar-dashboard").addEventListener(
            "click",
            () => {

                if (!operacionActiva) {

                    cargarSeccionActual();
                }
            }
        );

        // Productos.

        $("nuevo-producto").addEventListener(
            "click",
            () => {

                if (
                    !operacionActiva &&
                    accesoAutorizado
                ) {

                    abrirProducto();
                }
            }
        );

        $("buscar-producto-admin").addEventListener(
            "input",
            renderizarProductos
        );

        $("filtro-categoria-admin").addEventListener(
            "change",
            renderizarProductos
        );

        // Inventario.

        $("buscar-inventario").addEventListener(
            "input",
            renderizarInventario
        );

        $("filtro-stock").addEventListener(
            "change",
            renderizarInventario
        );

        // Pedidos.

        $("buscar-pedido").addEventListener(
            "input",
            renderizarPedidos
        );

        $("filtro-estado-pedido").addEventListener(
            "change",
            renderizarPedidos
        );

        // Usuarios.

        $("buscar-usuario").addEventListener(
            "input",
            renderizarUsuarios
        );

        $("filtro-rol").addEventListener(
            "change",
            renderizarUsuarios
        );

        // Cupones.

        $("nuevo-cupon").addEventListener(
            "click",
            () => {

                if (
                    !operacionActiva &&
                    accesoAutorizado
                ) {

                    abrirCupon();
                }
            }
        );

        // Reportes.

        $("generar-reporte").addEventListener(
            "click",
            () => {

                if (!operacionActiva) {

                    cargarSeccionActual();
                }
            }
        );

        ["fecha-desde", "fecha-hasta"].forEach(id => {

            $(id).addEventListener("change", () => {

                $("exportar-reporte").disabled = true;
            });
        });

        $("exportar-reporte").addEventListener(
            "click",
            exportarReporte
        );

        // Cerrar sesión.

        $("admin-cerrar-sesion").addEventListener(
            "click",
            cerrarSesionAdmin
        );

        configurarFormularios();

        // Verificar acceso al regresar mediante
        // el historial del navegador.

        window.addEventListener("pageshow", async evento => {

            if (!evento.persisted) return;

            $("admin-layout").hidden = true;

            try {

                if (await verificarAcceso()) {

                    await cargarSeccionActual();
                }

            } catch (error) {

                bloquearAcceso(error.message);
            }
        });
    }

    // ==========================================
    // INICIALIZACIÓN DEL PANEL
    // ==========================================

    async function iniciarPanel() {

        $("admin-layout").hidden = true;

        $("exportar-reporte").disabled = true;

        try {

            configurarEventos();

            const autorizado = await verificarAcceso();

            if (!autorizado) return;

            await cambiarSeccion("dashboard");

        } catch (error) {

            console.error(
                "Error del panel administrativo:",
                error
            );

            bloquearAcceso(error.message);
        }
    }

    // ==========================================
    // INICIAR CUANDO EL DOM ESTÉ DISPONIBLE
    // ==========================================

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarPanel,
            { once: true }
        );

    } else {

        iniciarPanel();
    }

})();

// ==========================================
// FIN DE ADMIN.JS
// OLYMPO*GIRLS
// DESPIERTA LA DIOSA QUE HAY EN TI
// ==========================================
