# Instrucciones

En esta pagina se generalizan los recursos para crear un entorno de pruebas para un backend web.

## 1. Dependencias

- [NVM/Nodejs](https://github.com/coreybutler/nvm-windows/releases/latest)
  
  En ventana de comandos instalar version de nodejs:
	
  ```Powershell
  nvm install lts
  nvm use lts
  ```
	
  Abre *PowerShell* como administrador (clic derecho > "Ejecutar como administrador") y ejecuta:
	
  ```Powershell
  Set-ExecutionPolicy RemoteSigned
  ```

  Después verifica con:
  ```Powershell
  node --version
  npm --version
  nvm list
  ```

- [VSCode](https://code.visualstudio.com/Download)
- [PostgreSQL](https://www.postgresql.org/download/)

## 2. Plugins VSCode

- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

  Configuramos la extensión, presionamos _Ctrl + Shift + P → "Preferences: Open Settings (JSON)_
  y añadimos el siguiente contenido:

  ```json
  {
    "editor.dropIntoEditor.preferences": [],
    "editor.formatOnSave": true,
    "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
    }
  }
  ```

- [Thunder Client](https://marketplace.visualstudio.com/items?itemName=rangav.vscode-thunder-client)

## 3. Modulos para nodeJS

```Powershell
npm init -y
npm install express http-status-codes
npm install dotenv joi
npm install bcrypt jsonwebtoken
npm install @prisma/client @prisma/adapter-pg pg  # Producción (tu código lo usa)
npm install prisma nodemon --save-dev             # Desarrollo (herramienta CLI)
npx prisma init
npx prisma generate
```

El comando <code>npm init -y</code> genera un archivo <code>package.json</code> en el que se registran las dependencias.

⚠️ **IMPORTANTE:** El comando `npx prisma init` sobrescribe el contenido del archivo `.env`.

## 4. Scripts recomendados

```json
"scripts": {
  "test": "echo \"Error: no test specified\" && exit 1",
  "start": "node server.js",
  "dev": "nodemon server.js",
  "debug": "nodemon --inspect=9229 server.js",
  "generate": "npx prisma generate",
  "migrate": "npx prisma migrate dev"
}
```

Para utilizar estos scripts tendremos que usar la siguiente instruccion en la terminal:

```Powershell
npm run { test | start | dev | debug | generate | migrate }
```

## 5. Debugger

Para depurar cuando usamos <b>Thunder Client</b>, tenemos que crear una configuración de depuración en <code>.vscode/launch.json</code>:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "attach",
      "name": "Attach Nodemon",
      "port": 9229,
      "restart": true
    }
  ]
}
```

<b><font size="3">Pasos a realizar</font></b>:

1. Arrancar servidor mediante <code>nodemon --inspect</code> o el script: 

    ```Powershell
    npm run debug
    ```
2. Establecer puntos de interrupción en el código.
3. Lanzar depurador con F5 con la configuración <b>"Attach Nodemon"</b>.
4. Lanzar petición desde Thunder Client.

## 6. Estructura del proyecto

```shell
proyecto/
  .vscode/
    launch.json
  prisma/
    schema.prisma
  src/
    config/           # Configuración (BD, variables de entorno)
    controllers/      # Lógica de cada ruta
    routes/           # Definición de rutas
    middleware/       # Funciones intermedias (auth, validación, errores)
    app.js            # Configuración de Express
  server.js         # Punto de entrada
  .env              # Variables de entorno (NO subir a Git)
  prisma.config.ts  # Configuración de Prisma 7
  package.json
```

## 7. Archivo .env
```code
PORT=3000
DATABASE_URL="postgresql://usuario:password@localhost:5432/nombre_bd"
JWT_SECRET="clave_secreta"
```
⚠️ **IMPORTANTE:** Este archivo contiene credenciales sensibles (contraseñas, claves secretas).
Nunca debe subirse a un repositorio. Añádelo siempre a `.gitignore`:

```gitignore
# .gitignore
node_modules/
.env
```

## 8. Configuracion de Prisma
### prisma.config.ts
```javascript
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
```
### schema.prisma
En este archivo declaramos los modelos de datos

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}

model NombreModelo {}
```

## 9. Uso de Prisma

### Crear base de datos
Abrir terminal y conectar a PostgreSQL:
```powershell
psql -U postgres
```

Crear la base de datos y salir:
```sql
CREATE DATABASE nombre_bd;
\q
```

### Definir modelos
Editar el archivo `prisma/schema.prisma` y añadir los modelos. Cada modelo se convierte en una tabla:
```prisma
model Usuario {
  id        Int      @id @default(autoincrement())
  nombre    String
  email     String   @unique
  password  String
  creadoEn  DateTime @default(now())
}
```

Decoradores más usados:
- `@id` → clave primaria
- `@default(autoincrement())` → autoincrementable
- `@default(now())` → fecha actual automática
- `@unique` → valor único, no se puede repetir
- `@default("valor")` → valor por defecto

Tipos de datos: `Int`, `String`, `Boolean`, `DateTime`, `Float`

### Aplicar migraciones
Cada vez que se modifica `schema.prisma`, ejecutar:
```powershell
npx prisma migrate dev --name descripcion_del_cambio
```
Esto crea la tabla en PostgreSQL y genera un archivo de migración en `prisma/migrations/` con el historial del cambio.

### Generar el cliente
Después de cada migración, generar el cliente para que el código reconozca los modelos:
```powershell
npx prisma generate
```

### Usar Prisma en el código
```javascript
// src/config/database.js
require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

module.exports = prisma;

```
⚠️ **Nota:** `dotenv` debe cargarse antes de importar este archivo.
Lo habitual es ponerlo como primera línea de `server.js`:
```javascript
require("dotenv").config();
```

### Operaciones CRUD
```javascript
const prisma = require("../config/database");

// Crear
const nuevo = await prisma.usuario.create({
  data: { nombre: "Ana", email: "ana@mail.com", password: hash }
});

// Leer todos
const todos = await prisma.usuario.findMany();

// Leer uno por ID
const uno = await prisma.usuario.findUnique({ where: { id: 1 } });

// Leer uno por campo único
const por_email = await prisma.usuario.findUnique({ where: { email: "ana@mail.com" } });

// Actualizar
const actualizado = await prisma.usuario.update({
  where: { id: 1 },
  data: { nombre: "Ana García" }
});

// Eliminar
const eliminado = await prisma.usuario.delete({ where: { id: 1 } });

// Filtrar
const filtrados = await prisma.usuario.findMany({
  where: { nombre: { contains: "Ana" } }
});
```

## 10. Autenticación (JWT + bcrypt)

### Hash de contraseñas
```javascript
const bcrypt = require("bcrypt");

// Al registrar: hashear
const salt = await bcrypt.genSalt(10);
const hash = await bcrypt.hash(password, salt);

// Al hacer login: comparar
const valido = await bcrypt.compare(password, hash);
```

### Generar y verificar tokens
```javascript
const jwt = require("jsonwebtoken");

// Generar token (al registrar o hacer login)
const token = jwt.sign(
  { id: usuario.id, email: usuario.email, rol: usuario.rol },
  process.env.JWT_SECRET,
  { expiresIn: "24h" }
);

// Verificar token (en middleware de autenticación)
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

### Middleware de autenticación
```javascript
// src/middleware/autenticar.js
const jwt = require("jsonwebtoken");

const autenticar = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token requerido" });
  }
  try {
    const token = authHeader.split(" ")[1];
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ error: "Token inválido" });
  }
};

module.exports = autenticar;
```

### Proteger rutas en app.js
```javascript
const autenticar = require("./middleware/autenticar");

app.use("/auth", authRoutes);              // Sin protección
app.use("/tareas", autenticar, tareasRoutes); // Protegida
```

## 11. Uso de Nodemon
Nodemon reinicia el servidor automáticamente al guardar cambios. Solo se usa en desarrollo.

### Ejecución
```powershell
# Ejecución normal (reinicio automático)
npm run dev

# Ejecución con depurador
npm run debug
```

### Diferencia con node
```powershell
node server.js      # Si cambias código, tienes que parar (Ctrl+C) y relanzar
nodemon server.js   # Detecta cambios y reinicia solo
```

### En producción
En producción nunca se usa nodemon. Se ejecuta con `node` directamente o con herramientas como PM2:
```powershell
npm start           # Ejecuta "node server.js"
```

## Notas rápidas

### Codificación de archivos
En Windows, PowerShell crea archivos en UTF-16 con el operador `>`.
Crear archivos siempre desde VSCode o con:
```powershell
New-Item archivo.js
```

### Asincronía
```javascript
// await PAUSA la función, pero el hilo principal sigue libre
async function ejemplo() {
  const dato = await operacionLenta(); // Se pausa aquí
  console.log(dato);                   // Espera al resultado
}
ejemplo();
console.log("Esto se ejecuta ANTES que dato");
```

### Destructuring
```javascript
// Objetos: por NOMBRE (el orden da igual)
const { email, nombre } = usuario;

// Renombrar
const { nombre: nombreUsuario } = usuario;

// Arrays: por POSICIÓN (el nombre da igual)
const [primero, segundo] = colores;

// Saltar elementos
const [primero, , tercero] = colores;
```

### Operadores || y ??
```javascript
// || ignora todo lo "falsy": false, 0, "", null, undefined
false || true      // true (MAL si false es un valor válido)

// ?? solo ignora null y undefined
false ?? true      // false (BIEN, respeta el valor)

// Regla: usar ?? para booleanos y números, || para strings y objetos
```

### Métodos de array útiles
```javascript
// find: devuelve el elemento
const tarea = tareas.find(t => t.id === 5);

// findIndex: devuelve la posición (-1 si no existe)
const indice = tareas.findIndex(t => t.id === 5);

// some: devuelve true si al menos uno cumple
const hayIncompletas = tareas.some(t => !t.completada);

// forEach: recorre (elemento, índice, array)
tareas.forEach((tarea, i) => console.log(i, tarea));

// map: transforma cada elemento y devuelve array nuevo
const titulos = tareas.map(t => t.titulo);

// splice: modifica el array original
tareas.splice(indice, 1);          // eliminar 1 en posición
tareas.splice(indice, 1, nuevo);   // reemplazar 1 en posición
```

### Spread operator
```javascript
// En objetos: las propiedades repetidas se sobreescriben (la última gana)
const actualizado = { ...original, titulo: "Nuevo" };

// En arrays: desempaqueta los elementos
tareas.push(...nuevasTareas);
```

### Express: req.params vs req.query vs req.body
```
GET /tareas/5           → req.params.id = "5"
GET /tareas?estado=true → req.query.estado = "true"
POST /tareas { json }   → req.body = { ... }
```