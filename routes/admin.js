const express = require('express');
const router = express.Router();
const db = require('../models/db');
const upload = require('../middleware/upload');
const { requireAuth } = require('../middleware/auth');

const COLECCIONES_VALIDAS = ['viajes', 'paquetes', 'vuelos', 'boletos'];

// Definición de campos por colección: usada para construir los formularios dinámicamente
const ESQUEMAS = {
  viajes: [
    { nombre: 'titulo', etiqueta: 'Título', tipo: 'text', requerido: true },
    { nombre: 'destino', etiqueta: 'Destino', tipo: 'text', requerido: true },
    { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', requerido: true },
    { nombre: 'imagenArchivo', etiqueta: 'Imagen (subir desde tu dispositivo)', tipo: 'archivo' },
    { nombre: 'imagen', etiqueta: 'o pega una URL de imagen', tipo: 'text' },
    { nombre: 'destacado', etiqueta: 'Destacar en portada', tipo: 'checkbox' }
  ],
  paquetes: [
    { nombre: 'titulo', etiqueta: 'Título', tipo: 'text', requerido: true },
    { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', requerido: true },
    { nombre: 'incluye', etiqueta: 'Incluye (separado por comas)', tipo: 'text', lista: true },
    { nombre: 'precio', etiqueta: 'Precio (MXN)', tipo: 'number', requerido: true },
    { nombre: 'duracion', etiqueta: 'Duración', tipo: 'text' },
    { nombre: 'imagenArchivo', etiqueta: 'Imagen (subir desde tu dispositivo)', tipo: 'archivo' },
    { nombre: 'imagen', etiqueta: 'o pega una URL de imagen', tipo: 'text' },
    { nombre: 'destacado', etiqueta: 'Destacar en portada', tipo: 'checkbox' }
  ],
  vuelos: [
    { nombre: 'origen', etiqueta: 'Origen', tipo: 'text', requerido: true },
    { nombre: 'destino', etiqueta: 'Destino', tipo: 'text', requerido: true },
    { nombre: 'aerolinea', etiqueta: 'Aerolínea', tipo: 'text' },
    { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'date' },
    { nombre: 'precio', etiqueta: 'Precio (MXN)', tipo: 'number', requerido: true },
    { nombre: 'tipo', etiqueta: 'Tipo (Redondo / Sencillo)', tipo: 'text' }
  ],
  boletos: [
    { nombre: 'atraccion', etiqueta: 'Atracción / Entrada', tipo: 'text', requerido: true },
    { nombre: 'ciudad', etiqueta: 'Ciudad', tipo: 'text' },
    { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea' },
    { nombre: 'precio', etiqueta: 'Precio (MXN)', tipo: 'number', requerido: true },
    { nombre: 'imagenArchivo', etiqueta: 'Imagen (subir desde tu dispositivo)', tipo: 'archivo' },
    { nombre: 'imagen', etiqueta: 'o pega una URL de imagen', tipo: 'text' }
  ]
};

const TITULOS = {
  viajes: 'Viajes',
  paquetes: 'Paquetes',
  vuelos: 'Vuelos',
  boletos: 'Boletos y entradas'
};

function validarColeccion(req, res, next) {
  if (!COLECCIONES_VALIDAS.includes(req.params.coleccion)) {
    return res.status(404).send('Sección no encontrada');
  }
  next();
}

// --- Login ---
router.get('/login', (req, res) => {
  if (req.session && req.session.autenticado) return res.redirect('/admin');
  res.render('admin/login', { error: null });
});

router.post('/login', (req, res) => {
  const { usuario, contrasena } = req.body;
  if (usuario === process.env.ADMIN_USER && contrasena === process.env.ADMIN_PASS) {
    req.session.autenticado = true;
    return res.redirect('/admin');
  }
  res.render('admin/login', { error: 'Usuario o contraseña incorrectos.' });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/admin/login'));
});

// --- Todo lo de abajo requiere sesión iniciada ---
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const datos = {};
    for (const c of COLECCIONES_VALIDAS) {
      datos[c] = await db.getAll(c);
    }
    const config = await db.getConfig();
    res.render('admin/dashboard', {
      datos,
      titulos: TITULOS,
      config,
      mensaje: req.query.mensaje || null
    });
  } catch (error) {
    next(error);
  }
});

router.post('/config', upload.single('logoArchivo'), async (req, res, next) => {
  try {
    const cambios = { ...req.body };
    if (req.file) {
      cambios.logo = `/img/uploads/${req.file.filename}`;
    }
    await db.updateConfig(cambios);
    res.redirect('/admin?mensaje=Datos de la agencia actualizados');
  } catch (error) {
    next(error);
  }
});

router.get('/:coleccion/nuevo', validarColeccion, (req, res) => {
  res.render('admin/formulario', {
    coleccion: req.params.coleccion,
    titulo: TITULOS[req.params.coleccion],
    campos: ESQUEMAS[req.params.coleccion],
    item: {},
    esNuevo: true
  });
});

router.post('/:coleccion', validarColeccion, upload.single('imagenArchivo'), async (req, res, next) => {
  try {
    const item = prepararDatos(req.params.coleccion, req.body, req.file);
    await db.create(req.params.coleccion, item);
    res.redirect('/admin?mensaje=Elemento agregado correctamente');
  } catch (error) {
    next(error);
  }
});

router.get('/:coleccion/:id/editar', validarColeccion, async (req, res, next) => {
  try {
    const item = await db.getById(req.params.coleccion, req.params.id);
    if (!item) return res.status(404).send('No encontrado');
    res.render('admin/formulario', {
      coleccion: req.params.coleccion,
      titulo: TITULOS[req.params.coleccion],
      campos: ESQUEMAS[req.params.coleccion],
      item,
      esNuevo: false
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:coleccion/:id', validarColeccion, upload.single('imagenArchivo'), async (req, res, next) => {
  try {
    const cambios = prepararDatos(req.params.coleccion, req.body, req.file);
    await db.update(req.params.coleccion, req.params.id, cambios);
    res.redirect('/admin?mensaje=Cambios guardados');
  } catch (error) {
    next(error);
  }
});

router.post('/:coleccion/:id/eliminar', validarColeccion, async (req, res, next) => {
  try {
    await db.remove(req.params.coleccion, req.params.id);
    res.redirect('/admin?mensaje=Elemento eliminado');
  } catch (error) {
    next(error);
  }
});

// Convierte los datos del formulario al formato correcto (números, listas, booleanos)
function prepararDatos(coleccion, body, archivo) {
  const campos = ESQUEMAS[coleccion];
  const item = {};
  campos.forEach((campo) => {
    if (campo.tipo === 'archivo') {
      return; // no es un dato que se guarde directo, se procesa aparte abajo
    } else if (campo.tipo === 'checkbox') {
      item[campo.nombre] = body[campo.nombre] === 'on';
    } else if (campo.tipo === 'number') {
      item[campo.nombre] = Number(body[campo.nombre]) || 0;
    } else if (campo.lista) {
      item[campo.nombre] = (body[campo.nombre] || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else {
      item[campo.nombre] = body[campo.nombre] || '';
    }
  });

  // Si se subio una imagen desde el dispositivo, tiene prioridad sobre la URL escrita a mano
  if (archivo) {
    item.imagen = `/img/uploads/${archivo.filename}`;
  }

  return item;
}

module.exports = router;
