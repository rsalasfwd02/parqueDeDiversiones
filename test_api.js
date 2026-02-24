const http = require('http');

const data = JSON.stringify({
    cliente: "Usuario de Prueba Node",
    items: { "vip": 1, "adultos": 1 },
    total: 47.0,
    timestamp: new Date().toISOString()
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/comprar',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    res.on('data', (d) => {
        process.stdout.write(d);
    });
});

req.on('error', (error) => {
    console.error(`Error: ${error.message}`);
});

req.write(data);
req.end();
