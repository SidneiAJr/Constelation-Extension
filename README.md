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
| Hospital | Patient, Doctor, Appointment |
| Store | Customer, Product, Sale, Stock, Supplier |
| HR | Employee, Position, Department, Vacation, Payroll |
| School | Student, Teacher, SchoolClass, Subject, Enrollment, Grade |
| Library | Book, Author, Reader, Loan, Reservation |
| Restaurant | Customer, DiningTable, Dish, Order, Reservation |
| Hotel | Guest, Room, Reservation, Payment, Employee |
| Gym | Student, Instructor, Plan, Workout, MembershipFee |
| Repair Shop | Customer, Vehicle, Mechanic, Part, ServiceOrder |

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

## Extras

- Deploy: Railway, Render, Fly.io, Heroku, Docker Compose, AWS Elastic Beanstalk.
- Deploy guides and `.env` file (optional).

## Before you run it

- Review the dependencies: many use `latest`. Remove what you don’t need.
- Fill in your credentials and never commit them.
- Add authentication before exposing routes.

## Contributing

Found a bug or have an idea? Open an issue on [GitHub](https://github.com/SidneiAJr/constellation-project-creatornew).