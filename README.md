# Дошка оголошень

Навчальний проєкт з дисципліни «Програмування веб-застосувань».

## Запуск

Потрібен Node.js LTS.

```
cd server
npm install
npm start
```

Після запуску відкрийте http://localhost:3000

## API

- `GET /api/posts` — усі оголошення
- `GET /api/posts/:id` — одне оголошення або 404
- `POST /api/posts` — нове оголошення (JSON: title, category, description, date)
