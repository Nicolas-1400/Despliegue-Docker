const express = require('express')
const app = express()

app.get('/', (req, res) => res.send('Hola desde Linux + Docker!'))
app.get('/saludo', (req, res) => res.send('Buenos dias desde /saludo'))
app.get('/info', (req, res) => res.send('Estas en /info'))
app.get('/adios', (req, res) => res.send('Hasta luego desde /adios'))

app.listen(3000, () => console.log('Servidor en puerto 3000'))