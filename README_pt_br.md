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

## Extras

- Deploy: Railway, Render, Fly.io, Heroku, Docker Compose, AWS Elastic Beanstalk.
- Guias de deploy e arquivo `.env` (opcionais).

## Antes de rodar

- Revise as dependências: várias usam `latest`. Remova o que não precisar.
- Preencha suas credenciais e nunca faça commit delas.
- Adicione autenticação antes de expor rotas.

## Contribuindo

Achou um bug ou tem uma sugestão? Abra uma issue no [GitHub](https://github.com/SidneiAJr/constellation-project-creatornew).