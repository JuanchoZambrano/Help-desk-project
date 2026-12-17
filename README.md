<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>

# Help Desk Interno

## Descripción

Help Desk Interno un sistema donde un equipo de soporte puede recibir solicitudes de parte de empleados de una empresa. Se maneja por medio de tickets los cuales crean empleados de dicha organización, posteriormente el administrador del equipo lo redirige al agente encargado y especializado de dicho mantenimiento y por medio de sistemas de notificaciones con WebSockets se reciben actualizaciones instantaneas.

## Requisitos previos.

* [Nest.js](https://nestjs.com/) v[12.0.0] o superior
* [pnpm](https://pnpm.io/es)
* [PostgreSQL](https://www.postgresql.org/)

## Ejecución del proyecto

### 1. Clonación completa de repositorio

Clonación del repositorio desde la terminal local.

```bash
$ git clone https://github.com/JuanchoZambrano/Help-desk-project
cd [nombre-de-la-carpeta]
```

### 2. Instalación de dependencias

```bash
pnpm install
```

> [!IMPORTANT]
> Asegurate de estar en la carpeta raiz del proyecto.

### 3. Configurar variables de entorno

```bash
cp .env.example .env
```

Posterior a ello completa las variables de entorno con las reales tuyas.

### 4. Migraciones de Base de datos y seeds

```bash
npx prisma migrate dev
npx prisma db seed
```

### 5. Levantar el servidor

> [!NOTE]
> Estará disponible en: http://localhost:TU_PUERTO/api/docs

```bash
pnpm run start:dev
```

## Decisiones de negocio

### Notificaciones

- Razones:
  - Sistema de notificaciones privado separado por salas (rooms).
  - Visualización inmediata en terminal.
  - Comunicación bidireccional entre cliente y servidor.
  - Configuración agil y directa.
  - Resolución y ajuste más rápidos sin depender de servicios o software de terceros.

### Roles y permisos

- ADMIN:
  - Recibe las tickets creados por los empleados.
  - Asigna los tickets a los agentes correspondientes.
  - Define el nivel de urgencia de atención de cada ticket.
  - Es el único rol autorizado para configurar categorías.
  - Gestiona los cambios en los usuarios.
- AGENTE:
  - Puede agregar comentarios internos o de seguimiento en los tickets asignados.
  - Actualiza el estado del ticket.
- EMPLEADO:
  - Crea tickets con la información requerida y necesaria para su atención.

### Metricas

- Permiten todos los tickets registrados en el sistema.
- Se presentan agrupadas por categoria y estados.

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
