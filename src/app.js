require('dotenv').config();
const express = require('express');
const morgan = require('morgan');


const app = express();
app.use(express.json());
app.use(morgan('dev'));


app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/blogs', require('./routes/blog.routes'));

morgan.token('time', () => new Date().toISOString());
app.use(morgan(':time :method :url :status :response-time ms'));

const errorHandler = require('./middlewares/error.middleware');
app.use(errorHandler);


module.exports = app;
