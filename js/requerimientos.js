
// ==========================================
// OLYMPO*GIRLS
// FASE 7 - REQUERIMIENTOS DEL SOFTWARE
// ==========================================

(() => {

    "use strict";

    const CLAVE_VERIFICACIONES =
        "olympo_requerimientos_v1";

    // ======================================
    // 30 REQUERIMIENTOS FUNCIONALES
    // ======================================

    const funcionales = [

        {
            id: "RF-01",
            titulo: "Visualizar catálogo de productos",
            categoria: "Catálogo",
            prioridad: "Alta",
            descripcion:
                "El sistema permitirá consultar los productos disponibles en la tienda, mostrando su nombre, imagen, precio y disponibilidad.",
            criterio:
                "Al ingresar al catálogo, se muestran los productos registrados en la base de datos."
        },

        {
            id: "RF-02",
            titulo: "Buscar productos",
            categoria: "Catálogo",
            prioridad: "Alta",
            descripcion:
                "El sistema permitirá buscar productos mediante palabras relacionadas con su información.",
            criterio:
                "Al escribir el nombre de un producto existente, el catálogo muestra las coincidencias."
        },

        {
            id: "RF-03",
            titulo: "Filtrar por categoría",
            categoria: "Catálogo",
            prioridad: "Alta",
            descripcion:
                "El usuario podrá filtrar los productos según su categoría comercial.",
            criterio:
                "Al seleccionar una categoría, únicamente se muestran los productos pertenecientes a ella."
        },

        {
            id: "RF-04",
            titulo: "Filtrar por colección mitológica",
            categoria: "Catálogo",
            prioridad: "Media",
            descripcion:
                "El sistema permitirá consultar productos pertenecientes a las colecciones Afrodita, Hera, Artemisa, Atenea, Perséfone y Hestia.",
            criterio:
                "Al seleccionar una colección, los resultados corresponden a la colección elegida."
        },

        {
            id: "RF-05",
            titulo: "Filtrar productos por precio",
            categoria: "Catálogo",
            prioridad: "Alta",
            descripcion:
                "El usuario podrá establecer un precio mínimo y máximo para delimitar los productos mostrados.",
            criterio:
                "Al establecer un rango válido, los productos visibles tienen precios comprendidos dentro de ese rango."
        },

        {
            id: "RF-06",
            titulo: "Ordenar productos",
            categoria: "Catálogo",
            prioridad: "Media",
            descripcion:
                "El sistema permitirá ordenar los productos por nombre y por precio ascendente o descendente.",
            criterio:
                "Al seleccionar un criterio de ordenamiento, los resultados se reorganizan correctamente."
        },

        {
            id: "RF-07",
            titulo: "Consultar detalle del producto",
            categoria: "Catálogo",
            prioridad: "Alta",
            descripcion:
                "El usuario podrá acceder a la información individual de cada producto, incluyendo descripción, precio, imagen y existencias.",
            criterio:
                "Al seleccionar un producto, se muestra la información correspondiente a su identificador."
        },

        {
            id: "RF-08",
            titulo: "Gestionar productos favoritos",
            categoria: "Catálogo",
            prioridad: "Media",
            descripcion:
                "El sistema permitirá marcar y desmarcar productos favoritos y consultar dicha selección.",
            criterio:
                "Un producto marcado como favorito permanece en la selección al recargar la página en el mismo navegador."
        },

        {
            id: "RF-09",
            titulo: "Agregar productos al carrito",
            categoria: "Carrito",
            prioridad: "Alta",
            descripcion:
                "El usuario podrá incorporar productos disponibles al carrito de compras.",
            criterio:
                "Al agregar un producto con existencias, este aparece en el carrito con la cantidad correspondiente."
        },

        {
            id: "RF-10",
            titulo: "Modificar cantidades del carrito",
            categoria: "Carrito",
            prioridad: "Alta",
            descripcion:
                "El sistema permitirá aumentar o disminuir las cantidades de los productos agregados.",
            criterio:
                "Al modificar una cantidad, se actualizan el subtotal y el total sin superar las existencias disponibles."
        },

        {
            id: "RF-11",
            titulo: "Eliminar productos del carrito",
            categoria: "Carrito",
            prioridad: "Alta",
            descripcion:
                "El usuario podrá eliminar individualmente los productos agregados al carrito.",
            criterio:
                "Al eliminar un producto, desaparece del carrito y los importes se recalculan."
        },

        {
            id: "RF-12",
            titulo: "Vaciar carrito de compras",
            categoria: "Carrito",
            prioridad: "Media",
            descripcion:
                "El sistema permitirá retirar todos los productos del carrito mediante una acción específica.",
            criterio:
                "Al confirmar el vaciado, el carrito queda sin productos y el total se restablece."
        },

        {
            id: "RF-13",
            titulo: "Calcular importes de compra",
            categoria: "Compras",
            prioridad: "Alta",
            descripcion:
                "El sistema calculará el subtotal, los descuentos, el costo de envío y el total de la compra.",
            criterio:
                "Los importes coinciden con los precios, cantidades, descuentos y reglas de envío establecidas."
        },

        {
            id: "RF-14",
            titulo: "Aplicar cupones de descuento",
            categoria: "Compras",
            prioridad: "Alta",
            descripcion:
                "El usuario podrá ingresar cupones activos para obtener descuentos sobre el subtotal.",
            criterio:
                "Un cupón válido aplica su porcentaje correspondiente y un cupón inválido es rechazado."
        },

        {
            id: "RF-15",
            titulo: "Registrar datos de envío",
            categoria: "Compras",
            prioridad: "Alta",
            descripcion:
                "El sistema solicitará nombre, correo, teléfono, ciudad y dirección para procesar un pedido.",
            criterio:
                "El formulario impide confirmar pedidos cuando faltan datos obligatorios."
        },

        {
            id: "RF-16",
            titulo: "Seleccionar método de pago",
            categoria: "Compras",
            prioridad: "Alta",
            descripcion:
                "El sistema permitirá seleccionar entre los métodos de pago simulados disponibles.",
            criterio:
                "El usuario puede seleccionar contraentrega, transferencia o tarjeta simulada."
        },

        {
            id: "RF-17",
            titulo: "Confirmar y registrar pedidos",
            categoria: "Compras",
            prioridad: "Alta",
            descripcion:
                "El sistema registrará los pedidos confirmados y generará un identificador único de compra.",
            criterio:
                "Al finalizar una compra válida, se registra el pedido y se muestra su identificador y total."
        },

        {
            id: "RF-18",
            titulo: "Actualizar existencias por compra",
            categoria: "Inventario",
            prioridad: "Alta",
            descripcion:
                "El sistema descontará del inventario las cantidades correspondientes a los pedidos confirmados.",
            criterio:
                "Después de una compra válida, el stock disminuye según las cantidades adquiridas."
        },

        {
            id: "RF-19",
            titulo: "Registrar cuentas de clientes",
            categoria: "Usuarios",
            prioridad: "Alta",
            descripcion:
                "El sistema permitirá crear cuentas mediante nombre, correo electrónico y contraseña.",
            criterio:
                "Un registro válido genera una cuenta con rol cliente y rechaza correos duplicados."
        },

        {
            id: "RF-20",
            titulo: "Iniciar sesión",
            categoria: "Usuarios",
            prioridad: "Alta",
            descripcion:
                "El sistema permitirá autenticar usuarios mediante sus credenciales registradas.",
            criterio:
                "Las credenciales válidas generan una sesión y las incorrectas son rechazadas."
        },

        {
            id: "RF-21",
            titulo: "Cerrar sesión",
            categoria: "Usuarios",
            prioridad: "Alta",
            descripcion:
                "El usuario podrá finalizar su sesión activa mediante una opción de cierre de sesión.",
            criterio:
                "Después del cierre, las rutas protegidas requieren una nueva autenticación."
        },

        {
            id: "RF-22",
            titulo: "Gestionar acceso administrativo",
            categoria: "Administración",
            prioridad: "Alta",
            descripcion:
                "El sistema permitirá el acceso al panel administrativo únicamente a cuentas autorizadas con rol administrador.",
            criterio:
                "Una cuenta administradora puede acceder al panel y una cuenta cliente recibe una restricción de acceso."
        },

        {
            id: "RF-23",
            titulo: "Registrar nuevos productos",
            categoria: "Administración",
            prioridad: "Alta",
            descripcion:
                "El administrador podrá crear productos indicando sus datos comerciales, categoría, colección, precio e inventario.",
            criterio:
                "Un producto registrado correctamente aparece en la base de datos y en el catálogo."
        },

        {
            id: "RF-24",
            titulo: "Editar productos existentes",
            categoria: "Administración",
            prioridad: "Alta",
            descripcion:
                "El administrador podrá modificar la información de los productos registrados.",
            criterio:
                "Los cambios guardados se reflejan al consultar nuevamente el producto."
        },

        {
            id: "RF-25",
            titulo: "Eliminar productos sin historial",
            categoria: "Administración",
            prioridad: "Media",
            descripcion:
                "El administrador podrá eliminar productos que no estén asociados a pedidos registrados.",
            criterio:
                "El sistema elimina productos sin historial y rechaza la eliminación de aquellos vinculados a pedidos."
        },

        {
            id: "RF-26",
            titulo: "Gestionar inventario",
            categoria: "Inventario",
            prioridad: "Alta",
            descripcion:
                "El administrador podrá consultar y actualizar las existencias, identificando productos disponibles, agotados y con stock bajo.",
            criterio:
                "Al guardar una cantidad válida, el inventario se actualiza y el catálogo refleja la nueva disponibilidad."
        },

        {
            id: "RF-27",
            titulo: "Gestionar pedidos",
            categoria: "Administración",
            prioridad: "Alta",
            descripcion:
                "El administrador podrá consultar pedidos y actualizar sus estados según las transiciones permitidas.",
            criterio:
                "El sistema permite cambios válidos de estado y restaura las existencias al cancelar un pedido elegible."
        },

        {
            id: "RF-28",
            titulo: "Administrar usuarios y roles",
            categoria: "Administración",
            prioridad: "Alta",
            descripcion:
                "El administrador podrá consultar las cuentas registradas y gestionar sus roles según las restricciones de seguridad.",
            criterio:
                "Los cambios autorizados se guardan sin permitir que un administrador modifique su propio rol."
        },

        {
            id: "RF-29",
            titulo: "Administrar cupones",
            categoria: "Administración",
            prioridad: "Media",
            descripcion:
                "El administrador podrá crear, editar, activar y desactivar cupones de descuento.",
            criterio:
                "Los cupones activos pueden utilizarse en compras y los desactivados son rechazados."
        },

        {
            id: "RF-30",
            titulo: "Consultar indicadores y reportes",
            categoria: "Administración",
            prioridad: "Media",
            descripcion:
                "El administrador podrá consultar indicadores comerciales, inventario y reportes de ventas por fechas, con exportación CSV.",
            criterio:
                "Los indicadores corresponden a los datos registrados y el reporte puede filtrarse y exportarse correctamente."
        }

    ];

    // ======================================
    // 30 REQUERIMIENTOS NO FUNCIONALES
    // ======================================

    const noFuncionales = [

        {
            id: "RNF-01",
            titulo: "Diseño adaptable",
            categoria: "Usabilidad",
            prioridad: "Alta",
            descripcion:
                "La interfaz deberá adaptarse a computadores, tabletas y teléfonos móviles.",
            criterio:
                "Las páginas principales son utilizables en resoluciones de 360, 768 y 1366 píxeles, sin desbordamientos generales."
        },

        {
            id: "RNF-02",
            titulo: "Identidad visual consistente",
            categoria: "Usabilidad",
            prioridad: "Media",
            descripcion:
                "La interfaz deberá conservar la identidad visual de OLYMPO*GIRLS, su temática mitológica y su paleta de colores.",
            criterio:
                "Las páginas mantienen los colores institucionales y una presentación coherente de botones, textos y encabezados."
        },

        {
            id: "RNF-03",
            titulo: "Navegación intuitiva",
            categoria: "Usabilidad",
            prioridad: "Alta",
            descripcion:
                "El sistema deberá proporcionar rutas de navegación comprensibles y opciones claramente identificadas.",
            criterio:
                "Un usuario puede localizar el catálogo, carrito e inicio de sesión desde la navegación principal."
        },

        {
            id: "RNF-04",
            titulo: "Legibilidad del contenido",
            categoria: "Accesibilidad",
            prioridad: "Alta",
            descripcion:
                "Los textos y controles deberán presentar tamaños y contrastes adecuados para facilitar su lectura.",
            criterio:
                "Los textos normales alcanzan una relación de contraste mínima de 4.5:1 y los textos grandes de 3:1, salvo excepciones aplicables."
        },

        {
            id: "RNF-05",
            titulo: "Navegación mediante teclado",
            categoria: "Accesibilidad",
            prioridad: "Alta",
            descripcion:
                "Las funciones principales deberán poder utilizarse mediante el teclado.",
            criterio:
                "Los enlaces, botones y formularios son alcanzables con Tab y muestran un indicador visible de enfoque."
        },

        {
            id: "RNF-06",
            titulo: "Etiquetas y alternativas textuales",
            categoria: "Accesibilidad",
            prioridad: "Alta",
            descripcion:
                "Los formularios deberán contar con etiquetas identificables y las imágenes informativas con alternativas textuales.",
            criterio:
                "Los campos tienen nombres accesibles y las imágenes informativas incluyen atributos alt apropiados."
        },

        {
            id: "RNF-07",
            titulo: "Tiempo de carga de páginas",
            categoria: "Rendimiento",
            prioridad: "Alta",
            descripcion:
                "Las páginas principales deberán cargarse en un tiempo objetivo máximo de tres segundos en el entorno local de pruebas.",
            criterio:
                "La mediana de cinco mediciones de carga completa, con caché desactivada, no supera tres segundos."
        },

        {
            id: "RNF-08",
            titulo: "Tiempo de respuesta de consultas",
            categoria: "Rendimiento",
            prioridad: "Alta",
            descripcion:
                "Las consultas habituales de productos deberán responder en un tiempo objetivo inferior a 500 milisegundos en el entorno local.",
            criterio:
                "El percentil 95 de veinte consultas GET al catálogo, con la base de datos de demostración, es inferior a 500 ms."
        },

        {
            id: "RNF-09",
            titulo: "Optimización de recursos",
            categoria: "Rendimiento",
            prioridad: "Media",
            descripcion:
                "El sistema deberá utilizar recursos gráficos y archivos de código adecuados para reducir cargas innecesarias.",
            criterio:
                "Las imágenes del catálogo tienen un tamaño objetivo máximo de 500 KB por archivo y no existen recursos duplicados innecesariamente."
        },

        {
            id: "RNF-10",
            titulo: "Compatibilidad entre navegadores",
            categoria: "Compatibilidad",
            prioridad: "Alta",
            descripcion:
                "La aplicación deberá funcionar en versiones actuales de Google Chrome, Microsoft Edge y Mozilla Firefox.",
            criterio:
                "El catálogo, carrito, autenticación y panel administrativo superan las pruebas básicas en los tres navegadores."
        },

        {
            id: "RNF-11",
            titulo: "Compatibilidad con Node.js",
            categoria: "Compatibilidad",
            prioridad: "Alta",
            descripcion:
                "El sistema deberá ejecutarse mediante un servidor Node.js compatible con las dependencias declaradas en package.json.",
            criterio:
                "Con Node.js 22 o una versión compatible y las dependencias instaladas, npm run dev inicia el servidor sin errores."
        },

        {
            id: "RNF-12",
            titulo: "Separación del código fuente",
            categoria: "Mantenibilidad",
            prioridad: "Alta",
            descripcion:
                "La aplicación deberá separar la estructura HTML, los estilos CSS y la lógica JavaScript en archivos organizados.",
            criterio:
                "El proyecto dispone de carpetas diferenciadas para páginas, estilos, scripts, datos y recursos."
        },

        {
            id: "RNF-13",
            titulo: "Claridad y documentación del código",
            categoria: "Mantenibilidad",
            prioridad: "Media",
            descripcion:
                "El código deberá utilizar nombres descriptivos y comentarios en las secciones relevantes.",
            criterio:
                "Una revisión del código permite identificar las responsabilidades de las funciones y módulos principales."
        },

        {
            id: "RNF-14",
            titulo: "Facilidad de mantenimiento",
            categoria: "Mantenibilidad",
            prioridad: "Media",
            descripcion:
                "El sistema deberá permitir modificaciones en los módulos sin exigir la reconstrucción completa del proyecto.",
            criterio:
                "Es posible modificar el catálogo o sus estilos sin alterar el funcionamiento de la autenticación."
        },

        {
            id: "RNF-15",
            titulo: "Documentación de requerimientos",
            categoria: "Mantenibilidad",
            prioridad: "Alta",
            descripcion:
                "El sistema deberá contar con documentación identificable de sus requerimientos funcionales y no funcionales.",
            criterio:
                "La página de requerimientos muestra 30 RF y 30 RNF con códigos únicos, descripciones y criterios de aceptación."
        },

        {
            id: "RNF-16",
            titulo: "Protección de contraseñas",
            categoria: "Seguridad",
            prioridad: "Alta",
            descripcion:
                "Las contraseñas deberán almacenarse mediante hashes seguros y no como texto plano.",
            criterio:
                "Los registros de usuarios contienen hashes bcrypt y las respuestas públicas de la API no incluyen passwordHash."
        },

        {
            id: "RNF-17",
            titulo: "Validación de datos en el servidor",
            categoria: "Seguridad",
            prioridad: "Alta",
            descripcion:
                "El servidor deberá validar los datos recibidos antes de procesar registros, pedidos y operaciones administrativas.",
            criterio:
                "Las solicitudes con campos inválidos, cantidades negativas o estados no permitidos son rechazadas."
        },

        {
            id: "RNF-18",
            titulo: "Control de acceso por roles",
            categoria: "Seguridad",
            prioridad: "Alta",
            descripcion:
                "Las operaciones administrativas deberán estar protegidas mediante autorización verificada en el servidor.",
            criterio:
                "Las solicitudes administrativas sin sesión reciben 401 y las cuentas cliente reciben 403 en la API protegida."
        },

        {
            id: "RNF-19",
            titulo: "Protección de sesiones",
            categoria: "Seguridad",
            prioridad: "Alta",
            descripcion:
                "Las sesiones deberán utilizar identificadores regenerados al autenticar y cookies con atributos de seguridad.",
            criterio:
                "La cookie de sesión utiliza HttpOnly y SameSite, y su identificador se regenera después de un inicio de sesión válido."
        },

        {
            id: "RNF-20",
            titulo: "Limitación de intentos de acceso",
            categoria: "Seguridad",
            prioridad: "Alta",
            descripcion:
                "El sistema deberá limitar los intentos de autenticación para reducir ataques automatizados.",
            criterio:
                "Al superar el límite configurado de 15 solicitudes de autenticación en 15 minutos, el servidor responde con el estado 429."
        },

        {
            id: "RNF-21",
            titulo: "Protección de configuración privada",
            categoria: "Seguridad",
            prioridad: "Alta",
            descripcion:
                "Las credenciales administrativas y secretos de sesión deberán mantenerse fuera del código público y del repositorio.",
            criterio:
                "El archivo .env está excluido del control de versiones y no puede descargarse mediante las rutas públicas del servidor."
        },

        {
            id: "RNF-22",
            titulo: "Protección de solicitudes administrativas",
            categoria: "Seguridad",
            prioridad: "Alta",
            descripcion:
                "Las solicitudes que modifican datos administrativos deberán validar su origen y formato.",
            criterio:
                "Una operación administrativa con origen no autorizado o formato distinto de JSON es rechazada por el servidor."
        },

        {
            id: "RNF-23",
            titulo: "Integridad del inventario",
            categoria: "Fiabilidad",
            prioridad: "Alta",
            descripcion:
                "El sistema deberá impedir que las operaciones de compra o administración produzcan existencias negativas.",
            criterio:
                "Una compra superior al stock disponible es rechazada y las existencias permanecen sin cambios."
        },

        {
            id: "RNF-24",
            titulo: "Consistencia de importes",
            categoria: "Fiabilidad",
            prioridad: "Alta",
            descripcion:
                "Los importes definitivos de las compras deberán calcularse a partir de los datos almacenados en el servidor.",
            criterio:
                "La manipulación de precios enviados desde el navegador no altera el precio definitivo registrado en el pedido."
        },

        {
            id: "RNF-25",
            titulo: "Prevención de pedidos duplicados",
            categoria: "Fiabilidad",
            prioridad: "Alta",
            descripcion:
                "El sistema deberá evitar el registro repetido de una misma solicitud de compra.",
            criterio:
                "Al repetir una solicitud válida con el mismo identificador de compra, no se crea otro pedido ni se descuenta nuevamente el inventario."
        },

        {
            id: "RNF-26",
            titulo: "Persistencia de información",
            categoria: "Fiabilidad",
            prioridad: "Alta",
            descripcion:
                "Los productos, usuarios, pedidos y cupones deberán conservarse después de reiniciar el servidor.",
            criterio:
                "Tras guardar cambios y reiniciar Node.js, los datos registrados permanecen disponibles en db.json."
        },

        {
            id: "RNF-27",
            titulo: "Manejo controlado de errores",
            categoria: "Fiabilidad",
            prioridad: "Alta",
            descripcion:
                "El sistema deberá manejar errores de validación, rutas inexistentes y fallos internos mediante respuestas controladas.",
            criterio:
                "Las solicitudes inválidas reciben códigos HTTP y mensajes apropiados sin exponer trazas internas al usuario."
        },

        {
            id: "RNF-28",
            titulo: "Respaldo y recuperación de datos",
            categoria: "Fiabilidad",
            prioridad: "Media",
            descripcion:
                "La información del proyecto deberá poder respaldarse y recuperarse mediante copias del archivo de datos.",
            criterio:
                "Una copia de seguridad de db.json puede restaurarse en un entorno de pruebas con el servidor detenido, conservando los registros."
        },

        {
            id: "RNF-29",
            titulo: "Capacidad de crecimiento del catálogo",
            categoria: "Escalabilidad",
            prioridad: "Media",
            descripcion:
                "El sistema deberá admitir un catálogo académico de al menos 100 productos sin modificar su estructura de datos.",
            criterio:
                "En una copia de pruebas con 100 productos, el catálogo y el panel administrativo cargan y permiten realizar búsquedas."
        },

        {
            id: "RNF-30",
            titulo: "Portabilidad del proyecto",
            categoria: "Portabilidad",
            prioridad: "Media",
            descripcion:
                "El proyecto deberá poder trasladarse a otro equipo compatible mediante sus archivos fuente, dependencias y configuración local.",
            criterio:
                "En otro equipo compatible, se instalan las dependencias, se configura .env y el proyecto inicia mediante npm run dev."
        }

    ];

    // ======================================
    // UNIFICAR REQUERIMIENTOS
    // ======================================

    const requerimientos = [

        ...funcionales.map(item => ({
            ...item,
            tipo: "RF"
        })),

        ...noFuncionales.map(item => ({
            ...item,
            tipo: "RNF"
        }))

    ];

    const idsValidos = new Set(
        requerimientos.map(item => item.id)
    );

    let verificaciones = new Set();

    let almacenamientoDisponible = true;

    // ======================================
    // FUNCIONES AUXILIARES
    // ======================================

    const $ = id => document.getElementById(id);

    function normalizar(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }

    function crearElemento(etiqueta, clase, texto) {

        const elemento =
            document.createElement(etiqueta);

        if (clase) {
            elemento.className = clase;
        }

        if (texto !== undefined) {
            elemento.textContent = texto;
        }

        return elemento;

    }

    function mostrarMensaje(texto) {

        $("req-mensaje").textContent = texto;

    }

    // ======================================
    // VALIDAR DOCUMENTACIÓN
    // ======================================

    function validarRequerimientos() {

        if (
            funcionales.length !== 30 ||
            noFuncionales.length !== 30 ||
            requerimientos.length !== 60 ||
            idsValidos.size !== 60
        ) {

            throw new Error(
                "La documentación debe contener 30 RF y 30 RNF con códigos únicos."
            );

        }

        for (const item of requerimientos) {

            if (
                !item.id ||
                !item.titulo ||
                !item.descripcion ||
                !item.criterio ||
                !item.categoria ||
                !["Alta", "Media", "Baja"]
                    .includes(item.prioridad)
            ) {

                throw new Error(
                    "Requerimiento incompleto: " + item.id
                );

            }

        }

    }

    // ======================================
    // CARGAR VERIFICACIONES
    // ======================================

    function cargarVerificaciones() {

        try {

            const datos = JSON.parse(
                localStorage.getItem(
                    CLAVE_VERIFICACIONES
                ) || "[]"
            );

            verificaciones = new Set(
                Array.isArray(datos)
                    ? datos.filter(id => idsValidos.has(id))
                    : []
            );

            almacenamientoDisponible = true;

        } catch {

            verificaciones = new Set();

            almacenamientoDisponible = false;

            mostrarMensaje(
                "No fue posible recuperar las verificaciones guardadas."
            );

        }

    }

    // ======================================
    // GUARDAR VERIFICACIONES
    // ======================================

    function guardarVerificaciones() {

        try {

            localStorage.setItem(
                CLAVE_VERIFICACIONES,
                JSON.stringify([...verificaciones])
            );

            almacenamientoDisponible = true;

            return true;

        } catch {

            almacenamientoDisponible = false;

            mostrarMensaje(
                "Las verificaciones actuales no pudieron guardarse en el navegador."
            );

            return false;

        }

    }

    // ======================================
    // ACTUALIZAR ESTADÍSTICAS
    // ======================================

    function actualizarEstadisticas() {

        const total = requerimientos.length;

        const cantidadVerificada =
            verificaciones.size;

        const pendientes =
            total - cantidadVerificada;

        const porcentaje = Math.round(
            cantidadVerificada / total * 100
        );

        $("req-total").textContent = total;

        $("req-total-rf").textContent =
            funcionales.length;

        $("req-total-rnf").textContent =
            noFuncionales.length;

        $("req-verificados").textContent =
            cantidadVerificada;

        $("req-porcentaje").textContent =
            porcentaje + "%";

        $("req-progreso").max = total;

        $("req-progreso").value =
            cantidadVerificada;

        $("req-progreso-texto").textContent =
            cantidadVerificada +
            " de " + total +
            " requerimientos verificados. " +
            pendientes +
            " pendientes de comprobar.";

        $("req-reiniciar").disabled =
            cantidadVerificada === 0;

    }

    // ======================================
    // CARGAR CATEGORÍAS
    // ======================================

    function cargarCategorias() {

        const selector = $("req-categoria");

        const categorias = [
            ...new Set(
                requerimientos.map(
                    item => item.categoria
                )
            )
        ].sort(
            (a, b) => a.localeCompare(b, "es")
        );

        selector.replaceChildren();

        const todas =
            crearElemento("option", "", "Todas");

        todas.value = "";

        selector.appendChild(todas);

        for (const categoria of categorias) {

            const opcion = crearElemento(
                "option",
                "",
                categoria
            );

            opcion.value = categoria;

            selector.appendChild(opcion);

        }

    }

    // ======================================
    // FILTRAR REQUERIMIENTOS
    // ======================================

    function obtenerFiltrados() {

        const busqueda = normalizar(
            $("req-buscar").value
        );

        const tipo = $("req-tipo").value;

        const categoria =
            $("req-categoria").value;

        const prioridad =
            $("req-prioridad").value;

        const estado =
            $("req-estado").value;

        return requerimientos.filter(item => {

            const contenido = normalizar([

                item.id,
                item.titulo,
                item.descripcion,
                item.categoria,
                item.criterio

            ].join(" "));

            const coincideBusqueda =
                !busqueda ||
                contenido.includes(busqueda);

            const coincideTipo =
                !tipo || item.tipo === tipo;

            const coincideCategoria =
                !categoria ||
                item.categoria === categoria;

            const coincidePrioridad =
                !prioridad ||
                item.prioridad === prioridad;

            const verificado =
                verificaciones.has(item.id);

            const coincideEstado =
                !estado ||
                (
                    estado === "verificado" &&
                    verificado
                ) ||
                (
                    estado === "pendiente" &&
                    !verificado
                );

            return (
                coincideBusqueda &&
                coincideTipo &&
                coincideCategoria &&
                coincidePrioridad &&
                coincideEstado
            );

        });

    }

    // ======================================
    // ACTUALIZAR VERIFICACIÓN
    // ======================================

    function cambiarVerificacion(id, marcado) {

        if (!idsValidos.has(id)) {
            return;
        }

        if (marcado) {

            verificaciones.add(id);

        } else {

            verificaciones.delete(id);

        }

        if (guardarVerificaciones()) {

            mostrarMensaje(
                id +
                (
                    marcado
                        ? " marcado como verificado."
                        : " marcado como pendiente."
                )
            );

        }

        actualizarEstadisticas();

        renderizarRequerimientos();

        const checkbox =
            $("verificar-" + id);

        if (checkbox) {

            checkbox.focus();

        } else {

            $("req-estado").focus();

        }

    }

    // ======================================
    // CREAR TARJETA
    // ======================================

    function crearTarjeta(item) {

        const verificado =
            verificaciones.has(item.id);

        const tarjeta = crearElemento(
            "article",
            "req-card"
        );

        tarjeta.id = "tarjeta-" + item.id;

        if (verificado) {

            tarjeta.classList.add(
                "req-card-verificada"
            );

        }

        // Cabecera

        const cabecera = crearElemento(
            "div",
            "req-card-cabecera"
        );

        const codigo = crearElemento(
            "span",
            "req-codigo",
            item.id
        );

        const estado = crearElemento(
            "span",
            "req-estado " +
            (
                verificado
                    ? "req-estado-verificado"
                    : "req-estado-pendiente"
            ),
            verificado
                ? "Verificado"
                : "Por verificar"
        );

        cabecera.append(codigo, estado);

        // Título

        const titulo = crearElemento(
            "h3",
            "",
            item.titulo
        );

        titulo.id = "titulo-" + item.id;

        tarjeta.setAttribute(
            "aria-labelledby",
            titulo.id
        );

        // Descripción

        const descripcion = crearElemento(
            "p",
            "req-descripcion",
            item.descripcion
        );

        // Metadatos

        const metadatos = crearElemento(
            "div",
            "req-metadatos"
        );

        const categoria = crearElemento(
            "span",
            "req-categoria",
            item.categoria
        );

        const prioridad = crearElemento(
            "span",
            "req-prioridad req-prioridad-" +
            item.prioridad.toLowerCase(),
            "Prioridad " + item.prioridad
        );

        metadatos.append(
            categoria,
            prioridad
        );

        // Criterio de aceptación

        const criterio = crearElemento(
            "div",
            "req-criterio"
        );

        const tituloCriterio = crearElemento(
            "strong",
            "",
            "Criterio de aceptación"
        );

        const textoCriterio = crearElemento(
            "p",
            "",
            item.criterio
        );

        criterio.append(
            tituloCriterio,
            textoCriterio
        );

        // Verificación

        const etiqueta = crearElemento(
            "label",
            "req-verificar"
        );

        const checkbox =
            document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.id =
            "verificar-" + item.id;

        checkbox.checked = verificado;

        checkbox.setAttribute(
            "aria-label",
            "Marcar " + item.id +
            " como verificado"
        );

        checkbox.addEventListener(
            "change",
            () => {

                cambiarVerificacion(
                    item.id,
                    checkbox.checked
                );

            }
        );

        const textoVerificar = crearElemento(
            "span",
            "",
            "Criterio comprobado mediante pruebas"
        );

        etiqueta.append(
            checkbox,
            textoVerificar
        );

        tarjeta.append(

            cabecera,
            titulo,
            descripcion,
            metadatos,
            criterio,
            etiqueta

        );

        return tarjeta;

    }

    // ======================================
    // RENDERIZAR LISTADO
    // ======================================

    function renderizarRequerimientos(
        lista = obtenerFiltrados()
    ) {

        const contenedor =
            $("req-listado");

        contenedor.replaceChildren();

        $("req-resultados").textContent =
            "Mostrando " +
            lista.length +
            " de " +
            requerimientos.length +
            " requerimientos.";

        if (lista.length === 0) {

            const vacio = crearElemento(
                "div",
                "req-vacio",
                "No se encontraron requerimientos con los filtros seleccionados."
            );

            contenedor.appendChild(vacio);

            return;

        }

        const fragmento =
            document.createDocumentFragment();

        for (const item of lista) {

            fragmento.appendChild(
                crearTarjeta(item)
            );

        }

        contenedor.appendChild(fragmento);

    }

    // ======================================
    // LIMPIAR FILTROS
    // ======================================

    function limpiarFiltros() {

        $("req-buscar").value = "";

        $("req-tipo").value = "";

        $("req-categoria").value = "";

        $("req-prioridad").value = "";

        $("req-estado").value = "";

        mostrarMensaje("");

        renderizarRequerimientos();

    }

    // ======================================
    // REINICIAR VERIFICACIONES
    // ======================================

    function reiniciarVerificaciones() {

        const confirmar = window.confirm(
            "¿Deseas eliminar todas las verificaciones guardadas en este navegador?"
        );

        if (!confirmar) {
            return;
        }

        verificaciones.clear();

        if (guardarVerificaciones()) {

            mostrarMensaje(
                "Las verificaciones fueron reiniciadas."
            );

        }

        actualizarEstadisticas();

        renderizarRequerimientos();

    }

    // ======================================
    // IMPRIMIR DOCUMENTACIÓN COMPLETA
    // ======================================

    function imprimirDocumentacion() {

        // Mostrar los 60 requerimientos,
        // independientemente de los filtros.

        renderizarRequerimientos(
            requerimientos
        );

        try {

            window.print();

        } finally {

            renderizarRequerimientos();

        }

    }

    // ======================================
    // EVENTOS
    // ======================================

    function configurarEventos() {

        $("req-buscar").addEventListener(
            "input",
            () => renderizarRequerimientos()
        );

        const selectores = [

            "req-tipo",
            "req-categoria",
            "req-prioridad",
            "req-estado"

        ];

        for (const id of selectores) {

            $(id).addEventListener(
                "change",
                () => renderizarRequerimientos()
            );

        }

        $("req-limpiar").addEventListener(
            "click",
            limpiarFiltros
        );

        $("req-reiniciar").addEventListener(
            "click",
            reiniciarVerificaciones
        );

        $("req-imprimir").addEventListener(
            "click",
            imprimirDocumentacion
        );

        // También funciona al imprimir
        // mediante Ctrl + P.

        window.addEventListener(
            "beforeprint",
            () => {

                renderizarRequerimientos(
                    requerimientos
                );

            }
        );

        window.addEventListener(
            "afterprint",
            () => {

                renderizarRequerimientos();

            }
        );

        // Sincronizar otras pestañas.

        window.addEventListener(
            "storage",
            evento => {

                if (
                    evento.key ===
                        CLAVE_VERIFICACIONES ||
                    evento.key === null
                ) {

                    cargarVerificaciones();

                    actualizarEstadisticas();

                    renderizarRequerimientos();

                }

            }
        );

    }

    // ======================================
    // INICIALIZAR DOCUMENTACIÓN
    // ======================================

    function iniciar() {

        if (!$("req-listado")) {
            return;
        }

        try {

            validarRequerimientos();

            cargarVerificaciones();

            cargarCategorias();

            configurarEventos();

            actualizarEstadisticas();

            renderizarRequerimientos();

            console.log(
                "OLYMPO*GIRLS: 60 requerimientos cargados."
            );

            if (!almacenamientoDisponible) {

                mostrarMensaje(
                    "El almacenamiento local no está disponible. Las verificaciones podrían perderse al recargar."
                );

            }

        } catch (error) {

            console.error(
                "Error en requerimientos:",
                error
            );

            mostrarMensaje(
                "No fue posible cargar la documentación del sistema."
            );

            $("req-resultados").textContent =
                "Error al cargar los requerimientos.";

        }

    }

    if (
        document.readyState === "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            iniciar
        );

    } else {

        iniciar();

    }

})();
