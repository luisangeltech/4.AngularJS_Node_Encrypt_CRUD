# AngularJS + Node.js: CRUD de contactos

Demostración de un CRUD en memoria con AngularJS, Express y Bootstrap. Las contraseñas ingresadas en nuevos contactos se cifran en el navegador mediante AES-GCM de Web Crypto.

## Tecnologías relevantes

- **AngularJS LTS (`@brickhouse-tech/angular-lts@^1.10.16`)**
- **Node.js `>=22`** y **Express `^5.3.0`**
- **Web Crypto API** (`crypto.subtle` con **AES-GCM** en el navegador)
- **Helmet `^9.0.0`** (cabeceras de seguridad HTTP) y **Morgan `^1.12.1`** (logging HTTP)
- **Bootstrap `^5.3.9`**
- **Nodemon `^3.1.14`** y ejecutor de pruebas nativo `node --test`

## Requisitos

- Node.js 22 o posterior
- npm

## Instalación y comandos

```bash
npm ci
npm start       # http://localhost:3000
npm run dev     # Servidor con reinicio automático
npm test        # Pruebas de cifrado y rutas HTTP
npm run audit   # Auditoría de dependencias
```

El servidor escucha por defecto solo en `127.0.0.1`. Para cambiarlo, configura `HOST` y `PORT`. El sitio usa dependencias locales y cabeceras de seguridad; no descarga AngularJS ni estilos desde CDNs.

## Estructura

```text
server.js                       # Express, archivos estáticos y cabeceras
app/app.js                      # Módulo y rutas AngularJS
app/config/contacts.js          # Contactos de ejemplo
app/controllers/controller.js  # Formularios, búsqueda y paginación
app/services/service.js        # Operaciones CRUD en memoria
app/assets/js/crypto.js        # Cifrado AES-GCM de sesión
app/views/                     # Vistas y estilos
test/                           # Pruebas automatizadas
```

## Alcance y seguridad

- No hay base de datos ni API de persistencia: los contactos se reinician al recargar o reiniciar la aplicación.
- La clave AES-GCM se genera aleatoriamente y solo vive en la sesión del navegador. El cifrado es una demostración; no protege secretos frente al propio navegador ni sustituye el cifrado y control de acceso del servidor.
- Los registros iniciales son datos ficticios. La contraseña solo se solicita al crear un contacto y se conserva cifrada en memoria durante la sesión.
- AngularJS oficial terminó su soporte; el proyecto usa una bifurcación comunitaria con parches de seguridad conocidos. No está respaldada oficialmente por Google.
