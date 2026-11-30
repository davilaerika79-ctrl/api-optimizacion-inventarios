const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PUERTO = 3000;

// Middlewares para recibir y responder en formato JSON
app.use(cors());
app.use(express.json());

// ============================================================================
// 1. SERVICIOS WEB: MODULO DE PRODUCTOS (/api/productos)
// ============================================================================

// GET: Consultar todos los productos
app.get('/api/productos', (req, res) => {
    const sql = 'SELECT * FROM productos';
    db.query(sql, (error, resultados) => {
        if (error) return res.status(500).json({ error: error.message });
        res.status(200).json(resultados);
    });
});

// POST: Registrar un nuevo producto
app.post('/api/productos', (req, res) => {
    const { sku, nombre_producto, unidad_medida, stock_seguridad } = req.body;
    if (!sku || !nombre_producto) {
        return res.status(400).json({ mensaje: 'El SKU y nombre_producto son obligatorios' });
    }
    const sql = 'INSERT INTO productos (sku, nombre_producto, unidad_medida, stock_seguridad) VALUES (?, ?, ?, ?)';
    db.query(sql, [sku, nombre_producto, unidad_medida || 'Unidad', stock_seguridad || 0], (error, resultado) => {
        if (error) return res.status(500).json({ error: error.message });
        res.status(201).json({
            mensaje: 'Producto creado exitosamente',
            id_producto: resultado.insertId
        });
    });
});

// PUT: Actualizar un producto existente por ID
app.put('/api/productos/:id', (req, res) => {
    const { id } = req.params;
    const { sku, nombre_producto, unidad_medida, stock_seguridad } = req.body;
    const sql = 'UPDATE productos SET sku = ?, nombre_producto = ?, unidad_medida = ?, stock_seguridad = ? WHERE id_producto = ?';
    db.query(sql, [sku, nombre_producto, unidad_medida, stock_seguridad, id], (error, resultado) => {
        if (error) return res.status(500).json({ error: error.message });
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Producto no encontrado' });
        res.status(200).json({ mensaje: 'Producto actualizado correctamente' });
    });
});

// DELETE: Eliminar un producto por ID
app.delete('/api/productos/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM productos WHERE id_producto = ?';
    db.query(sql, [id], (error, resultado) => {
        if (error) return res.status(500).json({ error: error.message });
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Producto no encontrado' });
        res.status(200).json({ mensaje: 'Producto eliminado correctamente' });
    });
});

// ============================================================================
// 2. SERVICIOS WEB: PLANEACION E INDICADORES (/api/planeacion)
// ============================================================================

// GET: Consultar registros de planeacion (DOH, Fill Rate, Forecast Accuracy)
app.get('/api/planeacion', (req, res) => {
    const sql = `
        SELECT p.id_planeacion, pr.sku, pr.nombre_producto, b.nombre_bodega,
               p.fecha_planeacion, p.demanda_pronosticada, p.doh_dias,
               p.fill_rate_porcentaje, p.forecast_accuracy
        FROM planeacion_inventarios p
        INNER JOIN productos pr ON p.id_producto = pr.id_producto
        INNER JOIN bodegas b ON p.id_bodega = b.id_bodega
    `;
    db.query(sql, (error, resultados) => {
        if (error) return res.status(500).json({ error: error.message });
        res.status(200).json(resultados);
    });
});

// POST: Registrar calculo de planeacion validando rangos (0 a 100%)
app.post('/api/planeacion', (req, res) => {
    const { id_producto, id_bodega, fecha_planeacion, demanda_pronosticada, doh_dias, fill_rate_porcentaje, forecast_accuracy } = req.body;

    if (fill_rate_porcentaje < 0 || fill_rate_porcentaje > 100 || forecast_accuracy < 0 || forecast_accuracy > 100) {
        return res.status(400).json({ mensaje: 'Fill Rate y Forecast Accuracy deben estar entre 0 y 100%' });
    }

    const sql = `
        INSERT INTO planeacion_inventarios
        (id_producto, id_bodega, fecha_planeacion, demanda_pronosticada, doh_dias, fill_rate_porcentaje, forecast_accuracy)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [id_producto, id_bodega, fecha_planeacion, demanda_pronosticada, doh_dias, fill_rate_porcentaje, forecast_accuracy], (error, resultado) => {
        if (error) return res.status(500).json({ error: error.message });
        res.status(201).json({
            mensaje: 'Planeacion registrada correctamente',
            id_planeacion: resultado.insertId
        });
    });
});

// Iniciar servidor
app.listen(PUERTO, () => {
    console.log(`Servidor API REST corriendo en http://localhost:${PUERTO}`);
});
