const multer = require('multer');
const path = require('path');
const fs = require('fs');

const CARPETA_DESTINO = path.join(__dirname, '..', 'public', 'img', 'uploads');

// Se asegura de que la carpeta exista (por si el hosting borra carpetas vacias)
if (!fs.existsSync(CARPETA_DESTINO)) {
  fs.mkdirSync(CARPETA_DESTINO, { recursive: true });
}

const almacenamiento = multer.diskStorage({
  destination: (req, file, cb) => cb(null, CARPETA_DESTINO),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const nombreUnico = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
    cb(null, nombreUnico);
  }
});

function filtroDeArchivo(req, file, cb) {
  const tiposPermitidos = /jpeg|jpg|png|webp|gif/;
  const extensionValida = tiposPermitidos.test(path.extname(file.originalname).toLowerCase());
  const mimeValido = tiposPermitidos.test(file.mimetype);

  if (extensionValida && mimeValido) {
    return cb(null, true);
  }
  cb(new Error('Solo se permiten imagenes (jpg, png, webp o gif)'));
}

const upload = multer({
  storage: almacenamiento,
  fileFilter: filtroDeArchivo,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB maximo por imagen
});

module.exports = upload;
