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
