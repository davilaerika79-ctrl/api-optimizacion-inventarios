const mysql = require('mysql2');

// Configuracion de conexion a la base de datos del proyecto
const conexion = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Contrasena de MySQL en XAMPP (vacia por defecto)
    database: 'optimizacion_inventarios_db'
});

conexion.connect((error) => {
    if (error) {
        console.error('Error al conectar con MySQL:', error.message);
        return;
    }
    console.log('Conexion exitosa a la base de datos optimizacion_inventarios_db');
});

module.exports = conexion;
