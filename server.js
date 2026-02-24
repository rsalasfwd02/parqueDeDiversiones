const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'db.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper to read DB
const readDB = () => {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading database:', error);
        return { atracciones: [] };
    }
};

// Helper to write DB
const writeDB = (data) => {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error writing to database:', error);
    }
};

// Serve index.html at root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'index.html'));
});

// Serve login.html
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'login.html'));
});

// Serve tickets.html
app.get('/tickets', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'tickets.html'));
});

// Also handle the case where the redirect is just 'login.html'
app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'login.html'));
});

// GET all attractions
app.get('/atracciones', (req, res) => {
    const db = readDB();
    res.json(db.atracciones);
});

// GET all tickets
app.get('/boletos', (req, res) => {
    const db = readDB();
    res.json(db.boletos);
});

// GET all sales (admin only)
app.get('/ventas', (req, res) => {
    const db = readDB();
    res.json(db.ventas || []);
});

// GET specific attraction
app.get('/atracciones/:id', (req, res) => {
    const db = readDB();
    const attraction = db.atracciones.find(a => a.id === parseInt(req.params.id));
    attraction ? res.json(attraction) : res.status(404).send('Atracción no encontrada');
});

// POST new attraction
app.post('/atracciones', (req, res) => {
    const db = readDB();
    const newAttraction = {
        id: Date.now(),
        ...req.body
    };
    db.atracciones.push(newAttraction);
    writeDB(db);
    res.status(201).json(newAttraction);
});

// PUT update attraction
app.put('/atracciones/:id', (req, res) => {
    const db = readDB();
    const index = db.atracciones.findIndex(a => a.id === parseInt(req.params.id));
    if (index !== -1) {
        db.atracciones[index] = { ...db.atracciones[index], ...req.body };
        writeDB(db);
        res.json(db.atracciones[index]);
    } else {
        res.status(404).send('Atracción no encontrada');
    }
});

// DELETE attraction
app.delete('/atracciones/:id', (req, res) => {
    const db = readDB();
    const filtered = db.atracciones.filter(a => a.id !== parseInt(req.params.id));
    if (filtered.length < db.atracciones.length) {
        db.atracciones = filtered;
        writeDB(db);
        res.status(204).send();
    } else {
        res.status(404).send('Atracción no encontrada');
    }
});

// POST simulate purchase
app.post('/comprar', (req, res) => {
    const db = readDB();
    const newSale = {
        id: Date.now(),
        ...req.body
    };

    if (!db.ventas) db.ventas = [];
    db.ventas.push(newSale);
    writeDB(db);

    console.log('Compra registrada:', newSale);
    res.status(200).json({ message: 'Compra exitosa', sale: newSale });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
