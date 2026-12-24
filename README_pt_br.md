# 🚀 Constellation — Gerador de Projetos Backend

[English](README.md)

Extensão do VS Code que cria **esqueletos** de projetos backend em TypeScript, JavaScript, Java, PHP e C#.

> ⚠️ Somente backend. Regras de negócio, queries, autenticação, validações e testes ficam por sua conta (procure por `// TODO`). O resultado **não está pronto para produção**.

## Como usar

**1.** Abra a paleta de comandos (`Ctrl+Shift+P`, `Cmd+Shift+P` no Mac)

![Passo 1](image.png)

**2.** Execute **Constellation: Create New Project**

![Passo 2](image-1.png)

**3.** Digite o nome do projeto

![Passo 3](image-2.png)

**4.** Escolha as opções

![Passo 4](image-3.png)

> Se a pasta já existir e você confirmar a sobrescrita, **o conteúdo dela é apagado**.

## Frameworks suportados

| Framework | Base | Requisito |
|---|---|---|
| TypeScript | Node.js + Express | Node.js 20+ |
| JavaScript | Node.js + Express | Node.js 20+ |
| Java Spring | Spring Boot | Java 17+ |
| Java Spark | Spark Framework | Java 17+ |
| PHP | Slim 4 | PHP 8.2+ |
| C# | ASP.NET Core 8 | .NET 8+ |

Laravel não é suportado. Requer VS Code 1.85.0+.

## Arquiteturas

MVC (padrão), DDD, Clean Architecture, Hexagonal.

## Templates de sistema

Cada um cria classes vazias (model, repository, service, controller, schema) para as entidades.

| Template | Entidades |
|---|---|
| Hospital | Patient, Doctor, Appointment, Nurse, MedicalRecord, Prescription, Exam, Room |
| Store | Customer, Product, Category, Sale, SaleItem, Stock, Supplier, Payment |
| HR | Employee, Position, Department, Vacation, Payroll, Benefit, Attendance, Candidate |
| School | Student, Teacher, SchoolClass, Subject, Enrollment, Grade, Attendance, Guardian |
| Library | Book, Author, Publisher, Category, Reader, Loan, Reservation, Fine |
| Restaurant | Customer, DiningTable, Dish, Ingredient, Order, OrderItem, Waiter, Reservation |
| Hotel | Guest, Room, RoomType, Reservation, CheckIn, Payment, Employee, ExtraService |
| Gym | Student, Instructor, Plan, Workout, Exercise, PhysicalAssessment, MembershipFee |
| Repair Shop | Customer, Vehicle, Mechanic, Part, ServiceOrder, Quote, Payment |
| Clinic | Patient, Professional, Appointment, Treatment, HealthPlan |
| Pet Shop | Owner, Pet, Veterinarian, Appointment, Vaccine, Product, Sale |
| E-commerce | Customer, Address, Product, Category, Cart, Order, Payment, Shipment, Review |
| Finance | Account, Transaction, Category, Invoice, Budget, CostCenter |
| Real Estate | Property, Owner, Tenant, Broker, Visit, Contract, Rent |
| Transport | Driver, Vehicle, Route, Cargo, Delivery, Maintenance |
| Events | Event, Organizer, Participant, Ticket, Venue, Sponsor |
| Help Desk | User, Ticket, Technician, Category, Comment, Equipment |
| CRM | Lead, Customer, Contact, Opportunity, Activity, Proposal |
| Condominium | Resident, Unit, CommonArea, Booking, Fee, Visitor |

## ORM

| Linguagem | ORM |
|---|---|
| TypeScript / JavaScript | TypeORM, Sequelize, Prisma, Drizzle, MikroORM |
| PHP | Eloquent, Doctrine |
| C# | Entity Framework Core, Dapper (micro-ORM) |
| Java Spring | Hibernate (Spring Data JPA) |
| Java Spark | Nenhum |

Bancos: MySQL, PostgreSQL, SQLite, MariaDB, Oracle, SQL Server. Projetos Java vêm configurados para MySQL.

Indisponível: Prisma com Oracle, Drizzle com Oracle ou SQL Server, Eloquent com Oracle.

Com Prisma, preencha `DATABASE_URL` e rode `npx prisma generate`. No PHP, bancos diferentes de MySQL/MariaDB exigem a extensão PDO correspondente no `Dockerfile`.

O MikroORM 7 exige Node.js 22.17+.

## Estrutura gerada

Layout MVC. Os arquivos de config são esqueletos vazios, salvo indicação em contrário.

### TypeScript

```
my-backend/
├── src/
│   ├── server.ts
│   ├── config/        env, database, cors, logger, rate-limit, security,
│   │                  jwt, swagger, redis, mail, upload
│   │                  + data-source (ORM), create-db (MySQL/MariaDB)
│   ├── controllers/   Home, Usuario, Auth
│   ├── services/      Usuario, Auth
│   ├── repositories/  Usuario
│   ├── models/        Usuario
│   ├── middlewares/   auth, errorHandler, validateUser
│   ├── routes/        index, userRoutes, authRoutes
│   ├── utils/         response, crypto, jwt
│   ├── schemas/  types/  exceptions/
│   └── entities/      ORM
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

### JavaScript

```
my-backend/
├── server.js
├── src/
│   ├── config/        env, database, cors, logger, rate-limit, security,
│   │                  jwt, swagger, redis, mail, upload
│   │                  + data-source (ORM), create-db (MySQL/MariaDB)
│   ├── controllers/   Home, Usuario, Auth
│   ├── services/      Usuario, Auth
│   ├── repositories/  Usuario
│   ├── models/        Usuario
│   ├── middlewares/   auth, errorHandler
│   ├── routes/        index, userRoutes, authRoutes
│   ├── utils/         response, crypto
│   ├── schemas/  types/  exceptions/
│   └── entities/      ORM
├── package.json
├── Dockerfile
├── .env.example
├── .gitignore
└── README.md
```

### Java Spring

```
my-backend/
├── src/main/java/com/example/
│   ├── Application.java
│   ├── config/        Env, Database, Cors, Logger, RateLimit, Security, Jwt...
│   ├── controllers/   Home, Usuario, Auth
│   ├── services/      Usuario, Auth
│   ├── repositories/  Usuario
│   └── models/        Usuario
├── pom.xml
├── Dockerfile
├── .env.example
└── README.md
```

### Java Spark

```
my-backend/
├── src/main/java/com/example/
│   ├── Main.java
│   ├── config/        Env, Database, Cors, Logger, RateLimit, Security, Jwt...
│   ├── controllers/   Home, Usuario, Auth
│   ├── services/      Usuario, Auth
│   ├── repositories/  Usuario
│   └── models/        Usuario
├── pom.xml
├── Dockerfile
├── .env.example
└── README.md
```

### PHP

```
my-backend/
├── app/
│   ├── Config/        Env, Database, Cors, Logger, RateLimit, Security, Jwt...
│   ├── Controllers/   Home, Usuario, Auth
│   ├── Services/      Usuario, Auth
│   ├── Repositories/  Usuario
│   ├── Models/        Usuario
│   ├── Middleware/    AuthMiddleware
│   └── Requests/  Exceptions/
├── config/database.php   (ORM)
├── public/index.php
├── composer.json
├── Dockerfile
├── .env.example
└── README.md
```

### C#

```
my-backend/
├── Config/            Env, Database, Cors, Logger, RateLimit, Security, Jwt...
├── Controllers/       Home, Usuario, Auth
├── Services/          Usuario, Auth
├── Repositories/      Usuario
├── Models/            Usuario
├── Data/AppDbContext.cs
├── DTOs/  Exceptions/  Interfaces/
├── Program.cs
├── appsettings.json
├── my-backend.csproj
├── Dockerfile
├── .env.example
└── README.md
```

### Pastas por arquitetura

| Arquitetura | Pastas |
|---|---|
| MVC | controllers, services, repositories, models, middlewares, routes, config, utils |
| DDD | domain, application, infrastructure, interfaces |
| Clean | entities, usecases, controllers, repositories, presenters |
| Hexagonal | core, ports, adapters, config |

Os arquivos base seguem o layout MVC mesmo quando outra arquitetura é escolhida. Um template de sistema adiciona uma classe por entidade e camada.

## Extras

- Deploy: Railway, Render, Fly.io, Heroku, Docker Compose, AWS Elastic Beanstalk.
- Guias de deploy e arquivo `.env` (opcionais).

## Antes de rodar

- Revise as dependências: várias usam `latest`. Remova o que não precisar.
- Preencha suas credenciais e nunca faça commit delas.
- Adicione autenticação antes de expor rotas.

## Contribuindo

Achou um bug ou tem uma sugestão? Abra uma issue no [GitHub](https://github.com/SidneiAJr/constellation-project-creatornew).