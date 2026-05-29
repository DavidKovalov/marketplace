require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const usersRoutes = require('./routes/users');
const carsRoutes = require('./routes/cars');
const messagesRoutes = require('./routes/messages');
const reviewsRoutes = require('./routes/reviews');
const imagesRoutes = require('./routes/images');

const app = express();

app.use(cors());
app.use(express.json());

// Роздаємо обидві папки upload за маршрутом /upload
// server/upload/ — нові завантажені файли (multer зберігає сюди)
app.use('/upload', express.static(path.join(__dirname, 'upload')));
// upload/ — старі файли в корені проєкту
app.use('/upload', express.static(path.join(__dirname, '../upload')));

app.use('/api/users', usersRoutes);
app.use('/api/cars', carsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/images', imagesRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'Car Marketplace API' });
});

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});