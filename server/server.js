// Сервер на Express: файли застосунку + API /api/posts

const express = require('express');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const APP_DIR = path.join(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data', 'posts.json');
const CATEGORIES = ['Речі', 'Послуги', 'Тварини'];

let posts = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));

// Зберігає оголошення у файл
function savePosts() {
    fs.writeFile(DATA_FILE, JSON.stringify(posts, null, 2), error => {
        if (error) {
            console.error('Не вдалося зберегти posts.json:', error);
        }
    });
}

function todayString() {
    return new Date().toISOString().slice(0, 10);
}

const app = express();

app.use(express.json());

// GET /api/posts - усі оголошення
app.get('/api/posts', (req, res) => {
    res.json(posts);
});

// GET /api/posts/:id - одне оголошення або 404
app.get('/api/posts/:id', (req, res) => {
    const post = posts.find(p => String(p.id) === req.params.id);
    if (!post) {
        return res.status(404).json({ error: 'Оголошення не знайдено' });
    }
    res.json(post);
});

// POST /api/posts - нове оголошення
app.post('/api/posts', (req, res) => {
    const { title, category, description = '', date = todayString() } = req.body || {};

    if (typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({ error: 'Потрібен заголовок оголошення' });
    }
    if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ error: 'Невідома категорія' });
    }
    if (typeof description !== 'string' || description.length > 200) {
        return res.status(400).json({ error: 'Опис має бути не довшим за 200 символів' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ error: 'Дата має бути у форматі РРРР-ММ-ДД' });
    }

    const post = {
        id: Date.now(),
        title: title.trim(),
        category,
        description: description.trim(),
        date
    };

    posts.push(post);
    savePosts();
    res.status(201).json(post);
});

// Невідомий шлях у /api - 404
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Такого ендпоінта немає' });
});

// Файли застосунку

app.get(['/', '/index.html'], (req, res) => {
    res.sendFile(path.join(APP_DIR, 'index.html'));
});

app.get('/script.js', (req, res) => {
    res.sendFile(path.join(APP_DIR, 'script.js'));
});

app.use('/css', express.static(path.join(APP_DIR, 'css')));
app.use('/assets', express.static(path.join(APP_DIR, 'assets')));

// Усе інше - 404
app.use((req, res) => {
    res.status(404).json({ error: 'Не знайдено' });
});

// Некоректний JSON - 400
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Некоректний JSON у тілі запиту' });
    }
    console.error(error);
    res.status(500).json({ error: 'Помилка сервера' });
});

app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
});
