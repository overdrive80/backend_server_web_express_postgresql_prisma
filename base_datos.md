# Capa de persistencia y ORM
## 1. Crear base de datos
Creamos una nueva para el proyecto final. Es mejor tenerla separada:
```powershell
psql -U postgres -c "CREATE DATABASE gestor_tareas;"
```
⚠️ **IMPORTANTE:** modificar el ```.env``` con los datos de conexión a la base da datos.
```
PORT=3000
DATABASE_URL="postgresql://postgres:tier3@localhost:5432/gestor_tareas"
JWT_SECRET="clave_secreta_gestor_tareas_2026"
```
## 2. Definicion de modelo de datos ORM
Abre prisma/schema.prisma y define todos los modelos del gestor de tareas:
```TypeScript
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}

model Usuario {
  id        Int      @id @default(autoincrement())
  nombre    String
  email     String   @unique
  password  String
  rol       String   @default("usuario")
  creadoEn  DateTime @default(now())

  // Cardinalidad N
  proyectos    Proyecto[]
  tareasAsignadas Tarea[]
  comentarios  Comentario[]
}

model Proyecto {
  id          Int      @id @default(autoincrement())
  nombre      String
  descripcion String?
  creador     Usuario  @relation(fields: [creadorId], references: [id]) 
  creadorId   Int
  creadoEn    DateTime @default(now())

  tareas Tarea[]
}

model Tarea {
  id          Int      @id @default(autoincrement())
  titulo      String
  descripcion String?
  estado      String   @default("pendiente")
  prioridad   String   @default("media")
  fechaLimite DateTime?
  proyecto    Proyecto @relation(fields: [proyectoId], references: [id])
  proyectoId  Int
  asignadoA   Usuario? @relation(fields: [asignadoId], references: [id])
  asignadoId  Int?
  creadoEn    DateTime @default(now())

  comentarios Comentario[]
}

model Comentario {
  id       Int      @id @default(autoincrement())
  texto    String
  autor    Usuario  @relation(fields: [autorId], references: [id])
  autorId  Int
  tarea    Tarea    @relation(fields: [tareaId], references: [id])
  tareaId  Int
  creadoEn DateTime @default(now())
}
```
⚠️ **IMPORTANTE:** En los modelos de datos, los campos anotados con `@relation` le permiten 
saber a Prisma cómo conectar los modelos, pero no crean ninguna columna en las tablas de la 
base de datos. Lo mismo ocurre con los campos que son arrays de otro modelo. La columna real 
(**foreign key**) la crea el campo `Int` asociado (por ejemplo, `creadorId Int`).

Ahora, fíjate en las relaciones:

* Un **Usuario** puede tener muchos **Proyectos**, **Tareas** y **Comentarios**. (*1:N*)
* Un **Proyecto** pertenece a un **Usuario** (*1:1*) y tiene muchas **Tareas**. (*1:N*)
* Una **Tarea** pertenece a un **Proyecto** y a un **Usuario** (*1:1*), y además puede tener **Comentarios**. (*1:N*)
* Un **Comentario** pertenece a un **Usuario** y a una **Tarea**. (*1:1*) 
* ```String?``` y ```Int?``` significan que el campo es opcional (puede ser ```null```)

Ejecuta para crear tablas:
```powershell
npx prisma migrate dev --name crear-modelos
```
Por último, genera la implementación de los modelos de datos:
```powershell
npx prisma generate
```