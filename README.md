# 🚀 Constellation — Backend Project Generator

[Português](README.pt-BR.md)

A VS Code extension that creates backend project **skeletons** in TypeScript, JavaScript, Java, PHP and C#.

> ⚠️ Backend only. Business logic, queries, authentication, validation and tests are yours to write (look for `// TODO`). The result is **not production ready**.

## How to use

**1.** Open the Command Palette (`Ctrl+Shift+P`, `Cmd+Shift+P` on Mac)

![Step 1](image.png)

**2.** Run **Constellation: Create New Project**

![Step 2](image-1.png)

**3.** Type the project name

![Step 3](image-2.png)

**4.** Choose the options

![Step 4](image-3.png)

> If the folder already exists and you confirm the overwrite, **its contents are deleted**.

## Supported frameworks

| Framework | Base | Requirement |
|---|---|---|
| TypeScript | Node.js + Express | Node.js 20+ |
| JavaScript | Node.js + Express | Node.js 20+ |
| Java Spring | Spring Boot | Java 17+ |
| Java Spark | Spark Framework | Java 17+ |
| PHP | Slim 4 | PHP 8.2+ |
| C# | ASP.NET Core 8 | .NET 8+ |

Laravel is not supported. VS Code 1.85.0+ is required.

## Architectures

MVC (default), DDD, Clean Architecture, Hexagonal.

## System templates

Each one creates empty classes (model, repository, service, controller, schema) for its entities.

| Template | Entities |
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

| Language | ORM |
|---|---|
| TypeScript / JavaScript | TypeORM, Sequelize, Prisma, Drizzle, MikroORM |
| PHP | Eloquent, Doctrine |
| C# | Entity Framework Core, Dapper (micro-ORM) |
| Java Spring | Hibernate (Spring Data JPA) |
| Java Spark | None |

Databases: MySQL, PostgreSQL, SQLite, MariaDB, Oracle, SQL Server. Java projects come configured for MySQL.

Not available: Prisma with Oracle, Drizzle with Oracle or SQL Server, Eloquent with Oracle.

With Prisma, set `DATABASE_URL` and run `npx prisma generate`. PHP with databases other than MySQL/MariaDB needs the matching PDO extension in the `Dockerfile`.

MikroORM 7 requires Node.js 22.17+.

## Generated structure

MVC layout. Config files are empty skeletons unless noted otherwise.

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

### Folders by architecture

| Architecture | Folders |
|---|---|
| MVC | controllers, services, repositories, models, middlewares, routes, config, utils |
| DDD | domain, application, infrastructure, interfaces |
| Clean | entities, usecases, controllers, repositories, presenters |
| Hexagonal | core, ports, adapters, config |

The base files follow the MVC layout even when another architecture is selected. A system template adds one class per entity and layer.

## Extras

- Deploy: Railway, Render, Fly.io, Heroku, Docker Compose, AWS Elastic Beanstalk.
- Deploy guides and `.env` file (optional).

## Before you run it

- Review the dependencies: many use `latest`. Remove what you don’t need.
- Fill in your credentials and never commit them.
- Add authentication before exposing routes.

## Contributing

Found a bug or have an idea? Open an issue on [GitHub](https://github.com/SidneiAJr/constellation-project-creatornew).