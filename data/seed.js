// Migra los datos de data/db.json a tu clúster de MongoDB Atlas.
// Se corre una sola vez (o cada vez que quieras reiniciar los datos de prueba).
// Uso: npm run seed

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const DB_PATH = path.join(__dirname, 'db.json');

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ Falta MONGODB_URI en tu archivo .env');
    process.exit(1);
  }

  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  const datos = JSON.parse(raw);

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB_NAME || 'pasaporte-viajes');

  // Config (documento único)
  await db.collection('config').deleteMany({});
  await db.collection('config').insertOne(datos.config);
  console.log('✅ Configuración migrada');

  // Colecciones con arreglos de elementos
  const colecciones = ['viajes', 'paquetes', 'vuelos', 'boletos'];
  for (const nombre of colecciones) {
    const items = datos[nombre] || [];
    await db.collection(nombre).deleteMany({});
    if (items.length) {
      await db.collection(nombre).insertMany(items);
    }
    console.log(`✅ ${items.length} elemento(s) migrados a "${nombre}"`);

    // Ajustamos el contador para que los próximos ids no choquen con los ya existentes
    const maxId = items.length ? Math.max(...items.map((i) => i.id)) : 0;
    await db.collection('contadores').updateOne(
      { _id: nombre },
      { $set: { valor: maxId } },
      { upsert: true }
    );
  }

  console.log('🎉 Migración completa');
  await client.close();
  process.exit(0);
}

seed().catch((error) => {
  console.error('❌ Error durante la migración:', error);
  process.exit(1);
});
