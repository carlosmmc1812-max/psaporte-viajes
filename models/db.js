const { MongoClient } = require('mongodb');

let client;
let db;

// --- Conexion ---
// Se llama una vez desde server.js antes de levantar el servidor.
async function connectDB() {
  if (db) return db; // ya conectado, evita reconectar

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Falta MONGODB_URI en las variables de entorno (.env)');
  }

  client = new MongoClient(uri);
  await client.connect();

  // Nombre de la base de datos dentro del cluster.
  // Si tu connection string no trae un nombre de base de datos despues de la "/",
  // MongoDB usa "test" por defecto, asi que lo forzamos aqui explicitamente.
  db = client.db(process.env.MONGODB_DB_NAME || 'pasaporte-viajes');

  console.log('Conectado a MongoDB Atlas');
  return db;
}

function getDb() {
  if (!db) throw new Error('La base de datos no esta conectada. Llama a connectDB() primero.');
  return db;
}

// --- Contador de ids autoincrementales por coleccion ---
// Sustituye al "Math.max(...) + 1" que usaba la version de archivo JSON.
async function nextId(coleccion) {
  const contador = await getDb().collection('contadores').findOneAndUpdate(
    { _id: coleccion },
    { $inc: { valor: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return contador.valor;
}

// --- Operaciones genericas por coleccion (viajes, paquetes, vuelos, boletos) ---

async function getAll(coleccion) {
  return getDb().collection(coleccion).find({}, { projection: { _id: 0 } }).toArray();
}

async function getById(coleccion, id) {
  return getDb().collection(coleccion).findOne({ id: Number(id) }, { projection: { _id: 0 } });
}

async function create(coleccion, item) {
  const id = await nextId(coleccion);
  const nuevo = { id, ...item };
  await getDb().collection(coleccion).insertOne(nuevo);
  delete nuevo._id;
  return nuevo;
}

async function update(coleccion, id, cambios) {
  const resultado = await getDb().collection(coleccion).findOneAndUpdate(
    { id: Number(id) },
    { $set: cambios },
    { returnDocument: 'after', projection: { _id: 0 } }
  );
  return resultado;
}

async function remove(coleccion, id) {
  const resultado = await getDb().collection(coleccion).deleteOne({ id: Number(id) });
  return resultado.deletedCount > 0;
}

async function getConfig() {
  return getDb().collection('config').findOne({}, { projection: { _id: 0 } });
}

async function updateConfig(cambios) {
  const resultado = await getDb().collection('config').findOneAndUpdate(
    {},
    { $set: cambios },
    { upsert: true, returnDocument: 'after', projection: { _id: 0 } }
  );
  return resultado;
}

module.exports = {
  connectDB,
  getAll,
  getById,
  create,
  update,
  remove,
  getConfig,
  updateConfig
};
