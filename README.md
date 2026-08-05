# Sitio web — Agencia de Viajes El Recuerdo

Sitio con temática de **sello de pasaporte** (efecto holograma incluido) con un
panel de administración para agregar y editar viajes, paquetes, vuelos y
boletos/entradas turísticas, sin tocar código.

## Requisitos

- Node.js 18 o superior instalado
- VS Code (o el editor que prefieras)

## Cómo correrlo en VS Code

1. Abre esta carpeta (`pasaporte-viajes`) en VS Code: `File > Open Folder`.
2. Abre una terminal integrada (`Ctrl + ñ` o `Terminal > New Terminal`).
3. Instala las dependencias:
   ```powershell
   npm install
   ```
4. Copia el archivo de variables de entorno y ajusta usuario/contraseña del panel:
   ```powershell
   copy .env.example .env
   ```
   Abre `.env` y cambia `ADMIN_USER`, `ADMIN_PASS` y `SESSION_SECRET` por tus propios valores.
5. Levanta el servidor:
   ```powershell
   npm start
   ```
   Para que se reinicie solo al guardar cambios durante el desarrollo:
   ```powershell
   npm run dev
   ```
6. Abre en el navegador:
   - Sitio público: http://localhost:3000
   - Panel de administración: http://localhost:3000/admin

## Cómo editar contenido (sin código)

Entra a `http://localhost:3000/admin`, inicia sesión con el usuario y
contraseña de tu `.env`, y desde ahí puedes:

- Agregar, editar o eliminar **Viajes**, **Paquetes**, **Vuelos** y **Boletos**.
- Marcar un viaje o paquete como "Destacado" (aparece con la cinta roja en la tarjeta).
- Cambiar el nombre de la agencia, el eslogan, el logo, teléfono, correo y WhatsApp.

Todo se guarda en `data/db.json` — no necesitas base de datos externa.

## Poner tu logo real

En el panel, sección "Datos de la agencia", pega la URL del logo. Si quieres
usar un archivo local en vez de una URL:

1. Copia tu imagen del logo a `public/img/logo.png`.
2. En el campo "URL del logo" escribe `/img/logo.png`.

Mientras no haya logo cargado, se muestra un sello circular "AVR" como
marcador de posición.

## Estructura del proyecto

```
pasaporte-viajes/
├── server.js              # Punto de entrada del servidor Express
├── data/db.json            # "Base de datos" en JSON (viajes, paquetes, vuelos, boletos, config)
├── models/db.js             # Funciones para leer/escribir data/db.json
├── middleware/auth.js        # Protege las rutas del panel
├── routes/
│   ├── public.js            # Ruta del sitio público
│   └── admin.js              # Login + CRUD del panel
├── views/
│   ├── index.ejs             # Página principal
│   ├── partials/              # Encabezado y pie de página reutilizables
│   └── admin/                 # Login, dashboard y formulario del panel
└── public/
    ├── css/style.css          # Tema visual (sello de pasaporte + holograma)
    ├── css/admin.css          # Estilos del panel
    └── js/main.js              # Efecto de holograma interactivo
```

## Notas sobre el diseño

- El sello grande del héroe y la franja de las tarjetas destacadas usan un
  degradado tipo holograma que reacciona al mover el mouse — imitando el
  sticker holográfico real de una visa/pasaporte.
- Los vuelos se muestran como talón de abordar y los boletos como entrada
  perforada, para mantener la temática de viaje/aduana en todo el sitio.
- Puedes ajustar colores y tipografías desde las variables al inicio de
  `public/css/style.css` (sección `:root`).

## Publicar el sitio en internet

Cuando quieras que sea visible fuera de tu computadora, puedes subirlo a un
servicio como Render, Railway o un VPS que soporte Node.js. Avísame si
quieres ayuda con ese paso.
