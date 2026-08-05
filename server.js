require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const { connectDB } = require('./models/db');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'secreto-temporal-cambiame',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 8 } // 8 horas
}));

app.use('/', publicRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).send('Página no encontrada');
});

// Manejador de errores general: muestra un mensaje entendible en vez de un error tecnico feo.
// Cubre, por ejemplo, cuando alguien sube una imagen muy pesada o de un formato no permitido.
app.use((err, req, res, next) => {
  console.error(err);
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).send('La imagen es demasiado pesada. El máximo permitido es 5 MB. Regresa y elige una imagen más ligera.');
  }
  if (err && err.message && err.message.includes('imagenes')) {
    return res.status(400).send('Ese archivo no es una imagen válida (solo se aceptan jpg, png, webp o gif). Regresa e intenta de nuevo.');
  }
  res.status(500).send('Ocurrió un error inesperado. Intenta de nuevo.');
});

async function iniciar() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`✈️  Servidor corriendo en http://localhost:${PORT}`);
      console.log(`🛂  Panel de administración en http://localhost:${PORT}/admin`);
    });
  } catch (error) {
    console.error('❌ No se pudo conectar a la base de datos:', error.message);
    process.exit(1);
  }
}

iniciar();
