
// ==========================================
// OLYMPO*GIRLS
// GESTIÓN DE USUARIOS Y AUTENTICACIÓN
// ==========================================

"use strict";

(() => {

    const $ = id => document.getElementById(id);

    const API_USUARIOS = "/api/usuarios";

    // ==========================================
    // INICIALIZACIÓN DEL SISTEMA
    // ==========================================

    function inicializarUsuarios() {

        configurarVisibilidadPassword();

        const login = $("form-login");
        const registro = $("form-registro");

        if (login) {

            login.addEventListener(
                "submit",
                iniciarSesion
            );

        }

        if (registro) {

            registro.addEventListener(
                "submit",
                registrarUsuario
            );

            $("password")?.addEventListener(
                "input",
                evaluarPassword
            );

            evaluarPassword();

        }

        const parametros = new URLSearchParams(
            window.location.search
        );

        if (
            login &&
            parametros.get("registro") === "ok"
        ) {

            mostrarMensajeAuth(
                "Cuenta creada correctamente. Ya puedes iniciar sesión.",
                true
            );

        }

        verificarSesionUsuario();

        console.info(
            "OLYMPO*GIRLS: módulo de usuarios inicializado."
        );

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            inicializarUsuarios
        );

    } else {

        inicializarUsuarios();

    }

    // ==========================================
    // COMUNICACIÓN CON NODE.JS
    // ==========================================

    async function solicitar(
        ruta,
        metodo = "GET",
        cuerpo
    ) {

        const opciones = {

            method: metodo,

            credentials: "same-origin",

            cache: "no-store",

            headers: {
                "Accept": "application/json"
            }

        };

        if (cuerpo !== undefined) {

            opciones.headers["Content-Type"] =
                "application/json";

            opciones.body = JSON.stringify(cuerpo);

        }

        let respuesta;

        try {

            respuesta = await fetch(
                ruta,
                opciones
            );

        } catch (error) {

            console.error(
                "Error de conexión:",
                error
            );

            throw new Error(
                "No se pudo conectar con el servidor Node.js. Verifica que esté ejecutándose."
            );

        }

        const tipoContenido =
            respuesta.headers.get("content-type") || "";

        if (!tipoContenido.includes("application/json")) {

            throw new Error(
                `Respuesta incorrecta del servidor (${respuesta.status}). Revisa la ruta ${ruta}.`
            );

        }

        let datos;

        try {

            datos = await respuesta.json();

        } catch {

            throw new Error(
                "El servidor devolvió una respuesta JSON inválida."
            );

        }

        if (!respuesta.ok) {

            throw new Error(
                datos?.mensaje ||
                `Error del servidor (${respuesta.status}).`
            );

        }

        if (!datos || typeof datos !== "object") {

            throw new Error(
                "La respuesta del servidor no es válida."
            );

        }

        return datos;

    }

    // ==========================================
    // MOSTRAR Y OCULTAR CONTRASEÑAS
    // ==========================================

    function configurarVisibilidadPassword() {

        document.querySelectorAll("[data-password]")
            .forEach(boton => {

                boton.addEventListener("click", () => {

                    const campo = $(
                        boton.dataset.password
                    );

                    if (!campo) return;

                    const mostrar =
                        campo.type === "password";

                    campo.type = mostrar
                        ? "text"
                        : "password";

                    boton.textContent = mostrar
                        ? "Ocultar"
                        : "Mostrar";

                    boton.setAttribute(
                        "aria-pressed",
                        String(mostrar)
                    );

                });

            });

    }

    // ==========================================
    // VALIDACIÓN DE CORREO
    // ==========================================

    function correoValido(correo) {

        return (
            typeof correo === "string" &&
            correo.length <= 254 &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
        );

    }

    // ==========================================
    // VALIDACIÓN DE CONTRASEÑA
    // ==========================================

    function passwordValida(password) {

        return (

            typeof password === "string" &&

            password.length >= 8 &&

            new TextEncoder()
                .encode(password).length <= 72 &&

            /[A-Za-z]/.test(password) &&

            /[0-9]/.test(password)

        );

    }

    // ==========================================
    // MEDIDOR DE SEGURIDAD DE CONTRASEÑA
    // ==========================================

    function evaluarPassword() {

        const password = $("password")?.value || "";

        const barra = $("nivel-password");

        const mensaje = $("seguridad-password");

        if (!barra || !mensaje) return;

        if (!password) {

            barra.style.width = "0%";

            mensaje.textContent =
                "Mínimo 8 caracteres, letras y números.";

            return;

        }

        if (!passwordValida(password)) {

            barra.style.width = "20%";

            barra.style.backgroundColor = "#B91C1C";

            mensaje.textContent =
                "La contraseña no cumple los requisitos mínimos.";

            return;

        }

        const nivel = [

            password.length >= 8,

            password.length >= 12,

            /[a-z]/.test(password) &&
                /[A-Z]/.test(password),

            /[0-9]/.test(password),

            /[^A-Za-z0-9]/.test(password)

        ].filter(Boolean).length;

        barra.style.width = `${nivel * 20}%`;

        barra.style.backgroundColor =
            nivel <= 2
                ? "#B91C1C"
                : nivel === 3
                    ? "#A16207"
                    : "#166534";

        const niveles = [

            "Sin contraseña",
            "Muy débil",
            "Débil",
            "Aceptable",
            "Buena",
            "Fuerte según las reglas básicas"

        ];

        mensaje.textContent = niveles[nivel];

    }

    // ==========================================
    // MENSAJES DE AUTENTICACIÓN
    // ==========================================

    function mostrarMensajeAuth(
        mensaje,
        exito = false
    ) {

        const elemento = $("mensaje-auth");

        if (!elemento) {

            console.warn(mensaje);

            alert(mensaje);

            return;

        }

        elemento.textContent = mensaje;

        elemento.className =
            `mensaje-auth ${exito ? "exito" : "error"}`;

    }

    function limpiarMensajeAuth() {

        const elemento = $("mensaje-auth");

        if (!elemento) return;

        elemento.textContent = "";

        elemento.className = "mensaje-auth";

    }

    // ==========================================
    // REGISTRO DE USUARIOS
    // ==========================================

    async function registrarUsuario(evento) {

        evento.preventDefault();

        limpiarMensajeAuth();

        const formulario = evento.currentTarget;

        const boton = formulario.querySelector(
            'button[type="submit"]'
        );

        const campoNombre = $("nombre");

        const campoCorreo = $("correo");

        const campoPassword = $("password");

        const campoConfirmar = $("confirmar-password");

        // Verificar conexión con registro.html

        if (

            !boton ||

            !campoNombre ||

            !campoCorreo ||

            !campoPassword ||

            !campoConfirmar

        ) {

            mostrarMensajeAuth(
                "Error de configuración del formulario de registro."
            );

            return;

        }

        if (
            boton.disabled ||
            !formulario.reportValidity()
        ) return;

        const nombre =
            campoNombre.value.trim();

        const correo =
            campoCorreo.value.trim().toLowerCase();

        const password =
            campoPassword.value;

        const confirmar =
            campoConfirmar.value;

        // Validar nombre

        if (
            nombre.length < 3 ||
            nombre.length > 100
        ) {

            mostrarMensajeAuth(
                "Ingresa un nombre válido."
            );

            campoNombre.focus();

            return;

        }

        // Validar correo

        if (!correoValido(correo)) {

            mostrarMensajeAuth(
                "Ingresa un correo electrónico válido."
            );

            campoCorreo.focus();

            return;

        }

        // Validar contraseña

        if (!passwordValida(password)) {

            mostrarMensajeAuth(
                "La contraseña debe tener mínimo 8 caracteres, letras y números, y máximo 72 bytes."
            );

            campoPassword.focus();

            return;

        }

        // Confirmar contraseña

        if (password !== confirmar) {

            mostrarMensajeAuth(
                "Las contraseñas no coinciden."
            );

            campoConfirmar.focus();

            return;

        }

        // Bloquear envío duplicado

        const textoOriginal = boton.textContent;

        boton.disabled = true;

        boton.textContent = "Creando cuenta...";

        try {

            const datos = await solicitar(

                `${API_USUARIOS}/registro`,

                "POST",

                {
                    nombre,
                    correo,
                    password
                }

            );

            if (!datos.usuario?.id) {

                throw new Error(
                    "No se pudo confirmar la creación de la cuenta."
                );

            }

            formulario.reset();

            evaluarPassword();

            mostrarMensajeAuth(
                "Cuenta creada correctamente.",
                true
            );

            window.location.href =
                "/pages/login.html?registro=ok";

        } catch (error) {

            mostrarMensajeAuth(
                error.message ||
                "No fue posible registrar el usuario."
            );

            console.error(
                "Error de registro:",
                error
            );

        } finally {

            boton.disabled = false;

            boton.textContent = textoOriginal;

        }

    }

    // ==========================================
    // INICIAR SESIÓN
    // ==========================================

    async function iniciarSesion(evento) {

        evento.preventDefault();

        limpiarMensajeAuth();

        const formulario = evento.currentTarget;

        const boton = formulario.querySelector(
            'button[type="submit"]'
        );

        const campoCorreo = $("correo");

        const campoPassword = $("password");

        if (
            !boton ||
            !campoCorreo ||
            !campoPassword
        ) {

            mostrarMensajeAuth(
                "Error de configuración del formulario de inicio de sesión."
            );

            return;

        }

        if (
            boton.disabled ||
            !formulario.reportValidity()
        ) return;

        const correo =
            campoCorreo.value.trim().toLowerCase();

        const password =
            campoPassword.value;

        if (!correoValido(correo)) {

            mostrarMensajeAuth(
                "Ingresa un correo electrónico válido."
            );

            campoCorreo.focus();

            return;

        }

        if (
            !password ||
            new TextEncoder().encode(password).length > 72
        ) {

            mostrarMensajeAuth(
                "Ingresa una contraseña válida."
            );

            campoPassword.focus();

            return;

        }

        const textoOriginal = boton.textContent;

        boton.disabled = true;

        boton.textContent = "Iniciando sesión...";

        try {

            const datos = await solicitar(

                `${API_USUARIOS}/login`,

                "POST",

                {
                    correo,
                    password
                }

            );

            if (!datos.usuario?.id) {

                throw new Error(
                    "El servidor no confirmó el inicio de sesión."
                );

            }

            // Comprobar que la sesión fue guardada

            const sesion = await solicitar(
                `${API_USUARIOS}/sesion`
            );

            if (
                !sesion.autenticado ||
                !sesion.usuario ||
                sesion.usuario.id !== datos.usuario.id
            ) {

                throw new Error(
                    "No se pudo establecer la sesión. Revisa la configuración del servidor."
                );

            }

            formulario.reset();

            mostrarMensajeAuth(
                "Sesión iniciada correctamente.",
                true
            );

            // Redireccionar según el rol

            if (sesion.usuario.rol === "admin") {

                window.location.href =
                    "/pages/admin.html";

            } else {

                window.location.href = "/";

            }

        } catch (error) {

            mostrarMensajeAuth(
                error.message ||
                "No fue posible iniciar sesión."
            );

            console.error(
                "Error de inicio de sesión:",
                error
            );

        } finally {

            boton.disabled = false;

            boton.textContent = textoOriginal;

        }

    }

    // ==========================================
    // VERIFICAR SESIÓN ACTIVA
    // ==========================================

    async function verificarSesionUsuario() {

        const enlace = document.querySelector(
            '.acciones-header a[href="/pages/login.html"]'
        );

        const espacioUsuario = $("usuario-sesion");

        if (!enlace && !espacioUsuario) return;

        try {

            const datos = await solicitar(
                `${API_USUARIOS}/sesion`
            );

            if (
                !datos.autenticado ||
                !datos.usuario
            ) {

                return;

            }

            mostrarUsuarioActivo(
                datos.usuario,
                enlace,
                espacioUsuario
            );

        } catch (error) {

            console.error(
                "Error al verificar la sesión:",
                error
            );

        }

    }

    // ==========================================
    // MOSTRAR USUARIO EN EL ENCABEZADO
    // ==========================================

    function mostrarUsuarioActivo(
        usuario,
        enlace,
        espacioUsuario
    ) {

        const contenedor =
            document.createElement("div");

        contenedor.className = "usuario-activo";

        const nombre = String(
            usuario.nombre || "Diosa"
        ).trim().split(/\s+/)[0];

        const saludo =
            document.createElement("span");

        saludo.textContent = `Hola, ${nombre}`;

        contenedor.appendChild(saludo);

        // Acceso administrativo

        if (usuario.rol === "admin") {

            const admin =
                document.createElement("a");

            admin.href = "/pages/admin.html";

            admin.textContent = "Administración";

            contenedor.appendChild(admin);

        }

        // Botón cerrar sesión

        const boton =
            document.createElement("button");

        boton.type = "button";

        boton.className = "btn-cerrar-sesion";

        boton.textContent = "Cerrar sesión";

        boton.addEventListener(
            "click",
            cerrarSesion
        );

        contenedor.appendChild(boton);

        if (espacioUsuario) {

            espacioUsuario.replaceChildren(
                contenedor
            );

        } else if (enlace) {

            enlace.replaceWith(contenedor);

        }

    }

    // ==========================================
    // CERRAR SESIÓN
    // ==========================================

    async function cerrarSesion(evento) {

        const boton = evento?.currentTarget;

        if (boton?.disabled) return;

        if (boton) {

            boton.disabled = true;

            boton.textContent = "Cerrando sesión...";

        }

        try {

            await solicitar(

                `${API_USUARIOS}/logout`,

                "POST"

            );

            // El carrito se conserva en localStorage

            window.location.href = "/";

        } catch (error) {

            const mensaje =
                error.message ||
                "No fue posible cerrar sesión.";

            if (
                typeof mostrarNotificacion === "function" &&
                $("notificacion")
            ) {

                mostrarNotificacion(mensaje);

            } else {

                alert(mensaje);

            }

            console.error(
                "Error al cerrar sesión:",
                error
            );

        } finally {

            if (boton) {

                boton.disabled = false;

                boton.textContent = "Cerrar sesión";

            }

        }

    }

})();

// ==========================================
// FIN DEL ARCHIVO USUARIOS.JS
// OLYMPO*GIRLS
// ==========================================
