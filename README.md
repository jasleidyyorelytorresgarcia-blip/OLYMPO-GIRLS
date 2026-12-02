# OLYMPO*GIRLS

## Despierta la diosa que hay en ti.

### 1. Descripción del proyecto

OLYMPO*GIRLS es una tienda virtual de productos de belleza,
cuidado personal y accesorios, inspirada en las diosas
de la mitología griega y dirigida a la comunidad femenina.

El proyecto tiene fines académicos y permite simular
el funcionamiento de un comercio electrónico.

### 2. Objetivo general

Desarrollar una tienda virtual funcional, intuitiva,
adaptable y visualmente atractiva que permita gestionar
productos, clientes, inventarios y pedidos.

### 3. Tecnologías utilizadas

- HTML5.
- CSS3.
- JavaScript.
- Node.js.
- Express.js.
- JSON.
- bcryptjs.
- express-session.
- dotenv.
- express-rate-limit.
- Visual Studio Code.

### 4. Instalación

Instalar Node.js en una versión compatible con el proyecto.

Abrir la carpeta OLYMPO-GIRLS en Visual Studio Code.

Ejecutar en la terminal:

    npm install

Configurar el archivo .env con las siguientes variables:

- PORT
- NODE_ENV
- SESSION_SECRET
- ADMIN_NOMBRE
- ADMIN_CORREO
- ADMIN_PASSWORD

SESSION_SECRET debe contener mínimo 32 caracteres.

La contraseña administrativa debe contener mínimo
12 caracteres, letras y números, y máximo 72 bytes.

El archivo data/db.json debe existir y contener
las colecciones necesarias para el sistema.

### 5. Ejecución del proyecto

Ejecutar:

    npm run dev

Abrir en el navegador:

    http://localhost:3000

### 6. Funcionalidades principales

- Catálogo de productos.
- Búsqueda y filtros.
- Colecciones mitológicas.
- Detalles de productos.
- Productos favoritos.
- Carrito de compras.
- Cupones de descuento.
- Registro de clientes.
- Inicio y cierre de sesión.
- Confirmación de pedidos.
- Actualización de inventario.
- Panel administrativo.
- Gestión de usuarios.
- Gestión de productos.
- Gestión de pedidos.
- Reportes comerciales.
- Documentación de requerimientos.

### 7. Colecciones

- Afrodita: perfumes.
- Hera: cuidado facial.
- Artemisa: cuidado corporal.
- Atenea: cuidado capilar.
- Perséfone: accesorios.
- Hestia: kits de belleza.

### 8. Identidad visual

- Pale Pink: #F3D7DC
- Piggy Pink: #F5C7D0
- Warm Rose Gold: #D98D9A
- Burgundy: #5B0F1B
- Dark Burgundy: #3E0911

### 9. Requerimientos del sistema

El proyecto documenta:

- 30 requerimientos funcionales.
- 30 requerimientos no funcionales.

Disponibles en:

    http://localhost:3000/pages/requerimientos.html

El cumplimiento debe verificarse mediante los criterios
de aceptación definidos para cada requerimiento.

### 10. Seguridad

El sistema incorpora:

- Cifrado unidireccional de contraseñas mediante bcrypt.
- Autenticación mediante sesiones.
- Control de acceso por roles.
- Validación de datos en el servidor.
- Protección de rutas administrativas.
- Variables de entorno privadas.
- Limitación de intentos de autenticación.

### 11. Acceso desde dispositivos móviles

Conectar el computador y el dispositivo móvil
a la misma red local.

Consultar la dirección IPv4 del computador
mediante el comando ipconfig.

Ingresar desde el navegador del dispositivo a:

    http://IP_DEL_COMPUTADOR:3000

La conexión depende de los permisos de red
y del firewall del equipo.

### 12. Limitaciones

Este proyecto es de carácter académico.

Los métodos de pago son simulados.

La base de datos utiliza archivos JSON.

Las sesiones se almacenan en memoria.

Para una implementación comercial se requiere
una infraestructura de producción, HTTPS,
una base de datos adecuada y una auditoría de seguridad.

### 13. Versión

Versión: 1.0.0
Año: 2026

OLYMPO*GIRLS
Despierta la diosa que hay en ti.
