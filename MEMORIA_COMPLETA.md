# Proyecto: Despliegue con Docker

Esta memoria documenta paso a paso todas las tareas realizadas para el proyecto de despliegue de aplicaciones y servicios utilizando **Docker** y **Docker Compose**. Los archivos y configuraciones de cada tarea se encuentran organizados en sus respectivas carpetas correspondientes.

A continuación, se detalla la configuración de las aplicaciones desplegadas, qué tecnologías se han usado y los comandos empleados en cada despliegue.

---

## 1. Tareas Mínimas (5 puntos)

**Objetivo:** Realizar el despliegue de una aplicación web construida con **Node.js**. La aplicación debe ser sencilla y contar con varias rutas que devuelvan saludos distintos.

**Carpeta:** `tarea-minima`
**Tecnologías:** Node.js, Express.js, Docker (Dockerfile).

### Archivos de la aplicación:

**`index.js`**
Este archivo contiene la lógica de nuestra aplicación Express. Hemos programado 4 rutas principales (`/`, `/saludo`, `/info`, y `/adios`), cada una con una resupuesta en formato texto.

```javascript
const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send(`
    <h1>¡Hola desde la ruta principal!</h1>
    <ul>
      <li><a href="/saludo">Ir a /saludo</a></li>
      <li><a href="/info">Ir a /info</a></li>
      <li><a href="/adios">Ir a /adios</a></li>
    </ul>
  `);
});

app.get("/saludo", (req, res) => res.send("Buenos dias desde /saludo"));
app.get("/info", (req, res) => res.send("Estas en /info"));
app.get("/adios", (req, res) => res.send("Hasta luego desde /adios"));

app.listen(3000, () => console.log("Servidor en puerto 3000"));
```

**`package.json`**
Define la aplicación y la única dependencia necesaria (`express`). Se generó automáticamente ejecutando `npm init -y` y `npm install express`.

### Archivos para Docker:

**`Dockerfile`**
Se encarga de decirle a Docker paso a paso cómo preparar la máquina que ejecutará el código:

```dockerfile
# 1. Indicamos qué imagen base queremos. Usamos la versión de node 18 tipo 'alpine', porque es una distribución superligera de Linux ideal para contenedores.
FROM node:18-alpine

# 2. Le decimos a Docker que todo lo que hagamos dentro será en la carpeta /app
WORKDIR /app

# 3. Copiamos el package.json para poder instalar dependencias
COPY package.json ./

# 4. Instalamos las dependencias necesarias de node (Express)
RUN npm install

# 5. Copiamos el resto del código (index.js, etc.) dentro del contenedor
COPY . .

# 6. Exponemos el puerto 3000 de forma informativa
EXPOSE 3000

# 7. Ejecutamos nuestra aplicación cuando levante el contenedor
CMD ["node", "index.js"]
```

**`.dockerignore`**
Archivo similar a `.gitignore`, evita que se copie la carpeta `node_modules` de nuestra máquina principal dentro del contenedor (porque ya hacemos un `npm install` en el `Dockerfile`), aligerando el proceso.

### Comandos de Despliegue:

Para la tarea mínima utilizamos comandos normales de Docker para construir y ejecutar basándonos exclusivamente en el `Dockerfile`.

1. **Construir la imagen:**

   ```bash
   docker build -t app-node .
   ```

   _(Este comando lee el `Dockerfile`, descarga Linux-Alpine y Node, y "fabrica" nuestra imagen etiquetándola con el nombre `app-node`)._

2. **Ejecutar el contenedor:**
   ```bash
   docker run -d -p 3000:3000 --name app-node app-node
   ```
   _(Pone la imagen en funcionamiento en segundo plano (`-d`) mapeando el puerto 3000 de nuestro PC local con el 3000 de la aplicación, y le pone el identificador nombre de contenedor (`--name app-node`))._

Podemos verificar su funcionamiento entrando en el PC a `http://localhost:3000` y a sus demás subrutas.

---

## 2. Tareas Adicionales (10 puntos)

### 2.1. ¿Qué es Docker Compose?

**Docker Compose** es una herramienta oficial diseñada para ayudar a definir y compartir aplicaciones multicontenedor. Con `docker compose` se puede crear un archivo YAML centralizado (generalmente `docker-compose.yml`) que define todos los servicios, redes, volúmenes de datos y variables de entorno que tu proyecto necesita. Con un único comando (`docker compose up`), se pueden crear y arrancar todos los contenedores descritos en la configuración, en el orden correo e interconectados automáticamente. Ahorra escribir largos comandos (`docker run -p... --network... -v...`) en la consola cada vez.

### 2.2. Despliegue de una Aplicación React (tareas-adicionales)

**Objetivo:** Desplegar un Front-End de React servido mediante **NGINX**.

**Carpeta:** `tareas-adicionales`

Para este despliegue se ha usado ViteJS para generar una plantilla estándar de react de inicio optimizada (con `npm create vite@latest`). Se generaron varios archivos predeterminados. El hito técnico aquí es utilizar un **Multi-Stage Build** (construcción en dos etapas) en nuestro `Dockerfile`:

**`Dockerfile`**

```dockerfile
# ETAPA 1: Construcción (Node.js)
# Usamos Node para procesar y comprimir todo el código fuente de React
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
# Este comando crea la carpeta "/app/dist" con archivos .js, .css y .html hipercomprimidos
RUN npm run build

# ETAPA 2: Producción (NGINX)
# NGINX es un servidor web ultrarrápido ideal para servir archivos estáticos (nuestros HTMLs)
FROM nginx:alpine
# Copiamos mágicamente el resultado de la Etapa 1 a la carpeta por defecto de NGINX de la Etapa 2
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
# Comando por defecto para mantener nginx encendido globalmente
CMD ["nginx", "-g", "daemon off;"]
```

**Comandos:**

```bash
docker build -t app-react .
docker run -d -p 3000:80 --name app-react app-react
```

_(Al puerto 80 es al que la imagen oficial de Nginx sirve por defecto los archivos por convención en la web)._

---

### 2.3. Despliegue BBDD MySQL (tareas-adicionales-2)

**Objetivo:** Desplegar un servidor de Base de Datos apoyándonos en la herramienta **Docker Compose**.

**Carpeta:** `tareas-adicionales-2`
**Tecnología:** MySQL 8.0 y phpMyAdmin.

En lugar del tedioso comando `docker run` con sus docenas de variables de entorno para las contraseñas, usamos nuestro primer `docker-compose.yml`.

**`docker-compose.yml`**

```yaml
version: "3.8"

services:
  mysql:
    image: mysql:8.0 # Descarga la imagen oficial del Gestor MySQL
    container_name: db-mysql
    restart: always # Se autoarranca si el ordenador se reinicia
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: mi_base_datos
      MYSQL_USER: usuario
      MYSQL_PASSWORD: password # Hemos prescrito credenciales globales y un usuario
    ports:
      - "3306:3306"
    volumes: # ¡VITAL! Evita que los datos mueran si el contenedor se apaga
      - mysql_data:/var/lib/mysql

  phpmyadmin: # Añadimos además un gestor visual de base de datos
    image: phpmyadmin:latest
    container_name: phpmyadmin
    restart: always
    environment:
      PMA_HOST: mysql # phpMyAdmin se conecta al servicio superior gracias a Docker Compose
      PMA_USER: usuario
      PMA_PASSWORD: password
    ports:
      - "8081:80"
    depends_on:
      - mysql # Garantiza que PHPMyAdmin no nazca antes que la BBDD

volumes:
  mysql_data: # Define la persistencia del sistema operativo anfitrión
```

**Comando de inicialización:**

```bash
docker compose up -d
```

Se levantan ambos, y podemos conectarnos a MySQL (en el puerto 3306) o acceder a su visualizador en web mediante `http://localhost:8081`.

---

### 2.4. Despliegue en Linux mediante WSL (tareas-adicionales-3)

**Objetivo:** Adaptar un anterior despliegue para instalar y orquestar el Docker Engine directamente dentro de un Subsistema Linux.

**Carpeta:** `tareas-adicionales-3`
**Sistema:** Ubuntu sobre WSL (Windows Subsystem for Linux).

1. Instalamos WSL y abrimos consola (`wsl --install`).
2. Actualizamos el sistema operativo virtual de Ubuntu instalando los repositorios para Linux de Docker directamente.
   ```bash
   sudo apt update
   sudo apt install -y docker.io
   sudo service docker start
   sudo usermod -aG docker $USER
   ```
3. Replicamos el `index.js`, `package.json` y el `Dockerfile` descritos en la tarea mínima y procedimos a ejecutar en la terminal de Linux.
   Una vez realizado el `docker build -t app-linux .` :
   ```bash
   docker run -d -p 4500:3000 --name linux-node linux-node
   ```
4. Confirmamos la ejecución usando el comando de consola de linux para hacer peticiones web `curl`:
   ```bash
   curl http://localhost:4500
   ```
   _Y al ser WSL una capa sobre Windows, el puerto 4500 queda mapeado globalmente y se puede abrir en el navegador normal de Windows._

---

## 3. Tarea Extra (Opción +1)

**Objetivo:** Desarrollar un ecosistema con contenedores interconectados con un FrontEnd, BackEnd, y BDD (Full-Stack).

**Carpeta:** `tareas-extra`
**Estructura:** React + NodeJS (Express) + MySQL.

En esta tarea hemos combinado todos los conocimientos previos aglutinando código Frontend (en /frontend), con el Backend de Node (en /backend) y levantando tres micro-servicios mediante un poderoso **Docker Compose** que unifica los Dockerfiles de los otros.

**`backend/index.js` (Resumen de lógica):**
El backend cuenta con dos rutas. Al arrancar se conecta a la BBDD mysql de forma persistente.

1. `GET /api/items` - Escupe en json los resultados de la BBDD tras un `SELECT *`.
2. `POST /api/items` - Manda un query `INSERT INTO` en MySQL.

**`frontend/src/App.jsx` (Lógica de React):**
El frontend es simple; hace una petición a la ruta `GET` y mapea los resultados en una `<ul/>` (lista iterativa en JSX). Por su parte, la caja de texto ejecuta y envía la petición con estructura de tipo `POST`.

**`docker-compose.yml` (El orquestador total)**

```yaml
version: "3.8"

services:
  # 1. Base de datos
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: fullstack_db
      MYSQL_USER: usuario
      MYSQL_PASSWORD: password
    volumes:
      - mysql_data:/var/lib/mysql
    networks:
      - app-network

  # 2. Servidor Lógico
  backend:
    build: ./backend # Ordena a Compose leer el Dockerfile en esa ruta
    ports:
      - "5000:5000"
    environment: # Pasa variables que nuestro código index.js recoge
      - MYSQL_HOST=mysql
      - MYSQL_USER=usuario
      - MYSQL_PASSWORD=password
      - MYSQL_DATABASE=fullstack_db
    depends_on:
      - mysql # Se espera a la inicialización de mysql usando sus puertos internos
    networks:
      - app-network

  # 3. Interfaz Visual
  frontend:
    build: ./frontend
    ports:
      - "3000:80" # Se expone fuera en el típico 3000 de React
    depends_on:
      - backend
    networks:
      - app-network

# Exigencia para que las 3 máquinas de contenedor se vean virtualmente por sus nombres de dominio entre ellas
networks:
  app-network:
    driver: bridge

volumes:
  mysql_data:
```

### Comandos de Ejecución Full-Stack:

Para encender el mega-proyecto basta con situarse en la carpeta raíz `tareas-extra` y usar:

```bash
docker compose up -d --build
```

_(`--build` garantiza que si hacemos cambios en el index.js de Node o en React, se recompile el bloque entero)._

Esto expone eficientemente 3 contenedores separados pero vinculados: la base de datos es accesible internamente y el Frontend en Nginx redirige hacia nuestro Back, almacenándolo persistentemente.

---

### Bibliografía y Referencias:

El trabajo aquí documentado, incluyendo las particularidades de `nginx`, `Dockerfile` multi-stage y uso de persistencia de credenciales MySQL en la configuración YAML han sido desarrolladas adaptando las fuentes y recursos educativos de mejores prácticas en Docker descritos en:

- _Dockerizing a Vite React App with Nginx._ Dev.to (smpjn)
- _Docker Compose: React, Node.js Express, MySQL Auth example._ Bezkoder Tutorials.
- _Dockerizing a Node.js web app._ (NodeJs Official Docker Guide)
