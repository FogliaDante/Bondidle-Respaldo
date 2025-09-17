const express = require('express');
const router = express.Router();
const db = require('../db'); // Ajusta la ruta según tu proyecto

// GET /colectivos - obtener todos los colectivos
router.get('/', (req, res) => {
  const query = 'SELECT * FROM colectivos';
  db.query(query, (err, results) => {
    if (err) {
      console.error('❌ Error al consultar la base de datos:', err);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
    res.json(results);
  });
});

// GET /colectivos/:linea - buscar colectivo por línea
router.get('/:linea', (req, res) => {
  const lineaBuscada = req.params.linea;

  const query = 'SELECT * FROM colectivos WHERE linea = ?';
  db.query(query, [lineaBuscada], (err, results) => {
    if (err) {
      console.error('❌ Error al consultar la base de datos:', err);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Esa línea no está en la base de datos' });
    }
    res.json(results[0]);
  });
});

module.exports = router;
