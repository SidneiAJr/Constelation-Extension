// templates/database/TemplateDriver.ts
import * as fs from 'fs';
import * as path from 'path';

export type Driver = 'mysql' | 'postgres' | 'sqlite' | 'mariadb' | 'oracle' | 'mssql';
export type ORM = 'typeorm' | 'sequelize' | 'prisma' | 'drizzle' | 'mikro-orm';

export function driverSQL(driver: Driver): string {
    switch (driver) {
        case 'mysql':    return 'mysql2';
        case 'postgres': return 'pg';
        case 'sqlite':   return 'better-sqlite3';
        case 'mariadb':  return 'mariadb';
        case 'oracle':   return 'oracledb';
        case 'mssql':    return 'mssql';
    }
}

// combinações que o ORM não atende aqui
const SEM_SUPORTE: Record<ORM, Driver[]> = {
    'typeorm': [], 'sequelize': [], 'mikro-orm': [],
    'prisma': ['oracle'],
    'drizzle': ['oracle', 'mssql']
};

export function suportaDriver(orm: ORM, driver: Driver): boolean {
    return !SEM_SUPORTE[orm].includes(driver);
}

const PORTAS: Record<Driver, number> = {
    mysql: 3306, mariadb: 3306, postgres: 5432, oracle: 1521, mssql: 1433, sqlite: 0
};

const host = `process.env.DB_HOST || 'localhost'`;
const porta = (d: Driver) => `Number(process.env.DB_PORT || ${PORTAS[d]})`;
const arquivoSqlite = `process.env.DB_NAME || 'database.sqlite'`;

interface Saida {
    deps: Record<string, string>;
    devDeps?: Record<string, string>;
    db: string;          // conteúdo de src/config/data-source
    conectar: string;    // promise que conecta antes de subir a API
    extras?: Record<string, string>;
}

// cabeçalho/rodapé mudam entre TS e JS
function modulo(ts: boolean, imports: [string, string][], nome: string, corpo: string): string {
    const topo = imports.map(([n, lib]) =>
        ts ? `import ${n} from '${lib}';` : `const ${n} = require('${lib}');`).join('\n');
    const dotenv = ts ? `import 'dotenv/config';` : `require('dotenv').config();`;
    return ts
        ? `${dotenv}\n${topo}\n\nexport const ${nome} = ${corpo};\n`
        : `${dotenv}\n${topo}\n\nconst ${nome} = ${corpo};\n\nmodule.exports = { ${nome} };\n`;
}

function typeorm(driver: Driver, ts: boolean): Saida {
    const banco = driver === 'oracle' ? 'serviceName' : 'database';
    const extra = driver === 'mssql' ? `\n    options: { trustServerCertificate: true },` : '';
    const conexao = driver === 'sqlite'
        ? `    type: 'better-sqlite3',\n    database: ${arquivoSqlite},`
        : `    type: '${driver}',
    host: ${host},
    port: ${porta(driver)},
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ${banco}: process.env.DB_NAME,${extra}`;
    const meta = ts ? `import 'reflect-metadata';\n` : `require('reflect-metadata');\n`;
    return {
        deps: { typeorm: '^1.0.0', 'reflect-metadata': 'latest', [driverSQL(driver)]: 'latest' },
        db: meta + modulo(ts, [['{ DataSource }', 'typeorm']], 'db', `new DataSource({
${conexao}
    entities: [__dirname + '/../entities/*.${ts ? '{ts,js}' : 'js'}'],
    synchronize: false
})`),
        conectar: 'db.initialize()'
    };
}

function sequelize(driver: Driver, ts: boolean): Saida {
    const lib = driver === 'mssql' ? 'tedious' : driver === 'sqlite' ? 'sqlite3' : driverSQL(driver);
    const config = driver === 'sqlite'
        ? `{\n    dialect: 'sqlite',\n    storage: ${arquivoSqlite}\n}`
        : `{
    dialect: '${driver}',
    host: ${host},
    port: ${porta(driver)},
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
}`;
    return {
        deps: { sequelize: '^6.37.0', [lib]: 'latest' },
        db: modulo(ts, [['{ Sequelize }', 'sequelize']], 'db', `new Sequelize(${config})`),
        conectar: 'db.authenticate()'
    };
}

// Prisma 6: a 7+ mudou a configuração (adapters)
function prisma(driver: Driver, ts: boolean): Saida {
    const provider = { mysql: 'mysql', mariadb: 'mysql', postgres: 'postgresql', sqlite: 'sqlite', mssql: 'sqlserver', oracle: '' }[driver];
    const url = {
        mysql: 'mysql://usuario:senha@localhost:3306/meu_banco',
        mariadb: 'mysql://usuario:senha@localhost:3306/meu_banco',
        postgres: 'postgresql://usuario:senha@localhost:5432/meu_banco',
        sqlite: 'file:./database.sqlite',
        mssql: 'sqlserver://localhost:1433;database=meu_banco;user=sa;password=senha;trustServerCertificate=true',
        oracle: ''
    }[driver];
    return {
        deps: { '@prisma/client': '^6.0.0' },
        devDeps: { prisma: '^6.0.0' },
        db: modulo(ts, [['{ PrismaClient }', '@prisma/client']], 'db', 'new PrismaClient()'),
        conectar: 'db.$connect()',
        extras: {
            'prisma/schema.prisma': `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "${provider}"
  url      = env("DATABASE_URL")
}
`,
            '.env.example': `\nDATABASE_URL="${url}"\n`
        }
    };
}

function drizzle(driver: Driver, ts: boolean): Saida {
    const [sub, lib] = driver === 'postgres' ? ['node-postgres', 'pg']
        : driver === 'sqlite' ? ['better-sqlite3', 'better-sqlite3']
        : ['mysql2', 'mysql2'];
    const config = driver === 'sqlite'
        ? arquivoSqlite
        : `{
    connection: {
        host: ${host},
        port: ${porta(driver)},
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    }
}`;
    return {
        deps: { 'drizzle-orm': '^0.45.0', [lib]: 'latest' },
        devDeps: { 'drizzle-kit': 'latest', ...(driver === 'postgres' ? { '@types/pg': 'latest' } : {}),
            ...(driver === 'sqlite' ? { '@types/better-sqlite3': 'latest' } : {}) },
        db: modulo(ts, [['{ drizzle }', `drizzle-orm/${sub}`]], 'db', `drizzle(${config})`),
        conectar: driver === 'sqlite'
            ? 'Promise.resolve().then(() => db.run(sql`select 1`))'
            : 'db.execute(sql`select 1`)'
    };
}

function mikroOrm(driver: Driver, ts: boolean): Saida {
    const nome = { mysql: 'mysql', mariadb: 'mariadb', postgres: 'postgresql', sqlite: 'sqlite', mssql: 'mssql', oracle: 'oracledb' }[driver];
    const conexao = driver === 'sqlite'
        ? `    dbName: ${arquivoSqlite},`
        : `    host: ${host},
    port: ${porta(driver)},
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    dbName: process.env.DB_NAME || 'meu_banco',`;
    return {
        deps: { '@mikro-orm/core': '^7.0.0', [`@mikro-orm/${nome}`]: '^7.0.0' },
        db: modulo(ts, [['{ MikroORM }', `@mikro-orm/${nome}`]], 'db', `new MikroORM({
${conexao}
    entities: [], // adicione suas entidades aqui
    discovery: { warnWhenNoEntities: false }
})`),
        conectar: 'db.connect()'
    };
}

const GERADORES: Record<ORM, (d: Driver, ts: boolean) => Saida> = {
    'typeorm': typeorm, 'sequelize': sequelize, 'prisma': prisma, 'drizzle': drizzle, 'mikro-orm': mikroOrm
};

// cria o banco antes de o ORM conectar (só MySQL e MariaDB)
function scriptCreateDB(ts: boolean): string {
    const topo = ts
        ? `import 'dotenv/config';
import mysql2 from 'mysql2/promise';

export async function createDB(): Promise<string> {`
        : `require('dotenv').config();
const mysql2 = require('mysql2/promise');

async function createDB() {`;
    return `${topo}
    const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

    if (!DB_HOST || !DB_USER || !DB_PASSWORD || !DB_NAME) {
        throw new Error('albertool-db: variáveis de ambiente faltando — verifique DB_HOST, DB_USER, DB_PASSWORD, DB_NAME');
    }

    const conn = await mysql2.createConnection({
        host: DB_HOST,
        port: Number(DB_PORT || 3306),
        user: DB_USER,
        password: DB_PASSWORD,
    });

    await conn.query(\`CREATE DATABASE IF NOT EXISTS \\\`\${DB_NAME}\\\`\`);
    await conn.end();

    console.log(\`albertool-db: banco "\${DB_NAME}" pronto\`);
    return DB_NAME;
}
${ts ? '' : '\nmodule.exports = { createDB };\n'}`;
}

function scriptCors(ts: boolean): string {
    const topo = ts
        ? `import 'dotenv/config';
import { CorsOptions } from 'cors';

export const corsOptions: CorsOptions = {`
        : `require('dotenv').config();

const corsOptions = {`;
    return `${topo}
    // CORS_ORIGIN=http://localhost:5173,https://meusite.com
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
};
${ts ? '' : '\nmodule.exports = { corsOptions };\n'}`;
}

export function generateORM(projectPath: string, driver: Driver, framework: 'typescript' | 'javascript', orm: ORM = 'typeorm') {
    if (!suportaDriver(orm, driver)) throw new Error(`${orm} não suporta ${driver} neste gerador`);

    const ts = framework === 'typescript';
    const saida = GERADORES[orm](driver, ts);
    const em = (arquivo: string) => path.join(projectPath, arquivo);

    // package.json: tira o que veio fixo no template e coloca o escolhido
    const pkg = JSON.parse(fs.readFileSync(em('package.json'), 'utf8'));
    delete pkg.dependencies.mysql2;
    delete pkg.dependencies.typeorm;
    Object.assign(pkg.dependencies, saida.deps);
    const criaBanco = driver === 'mysql' || driver === 'mariadb';
    if (criaBanco) pkg.dependencies.mysql2 = 'latest';
    pkg.dependencies.cors = pkg.dependencies.cors || 'latest';
    pkg.devDependencies = { ...pkg.devDependencies, ...saida.devDeps };
    if (ts) pkg.devDependencies['@types/cors'] = 'latest';
    fs.writeFileSync(em('package.json'), JSON.stringify(pkg, null, 2));

    fs.mkdirSync(em('src/entities'), { recursive: true });
    fs.mkdirSync(em('src/config'), { recursive: true });
    const ext = ts ? 'ts' : 'js';
    fs.writeFileSync(em(`src/config/data-source.${ext}`), saida.db);
    fs.writeFileSync(em(`src/config/cors.${ext}`), scriptCors(ts));
    if (criaBanco) fs.writeFileSync(em(`src/config/create-db.${ext}`), scriptCreateDB(ts));

    for (const [arquivo, conteudo] of Object.entries(saida.extras ?? {})) {
        fs.mkdirSync(path.dirname(em(arquivo)), { recursive: true });
        fs.appendFileSync(em(arquivo), conteudo);
    }

    // server: só sobe a API depois de conectar no banco
    const serverPath = em(ts ? 'src/server.ts' : 'server.js');
    const importServer = ts
        ? `import { db } from './config/data-source';\nimport { corsOptions } from './config/cors';`
        : `const { db } = require('./src/config/data-source');\nconst { corsOptions } = require('./src/config/cors');`;
    // drizzle usa `sql` na checagem de conexão
    const importSql = orm !== 'drizzle' ? '' : ts
        ? `\nimport { sql } from 'drizzle-orm';`
        : `\nconst { sql } = require('drizzle-orm');`;
    const importCreate = !criaBanco ? '' : ts
        ? `\nimport { createDB } from './config/create-db';`
        : `\nconst { createDB } = require('./src/config/create-db');`;
    const conectar = criaBanco ? `createDB()\n    .then(() => ${saida.conectar})` : saida.conectar;

    let server = fs.readFileSync(serverPath, 'utf8')
        .replace(/app\.listen\([\s\S]*\}\);/, (listen) =>
            `${conectar}\n    .then(() => ${listen.slice(0, -1)})\n    .catch(console.error);`);
    if (server.includes('app.use(cors());')) {
        server = server.replace('app.use(cors());', 'app.use(cors(corsOptions));');
    } else {
        const importCors = ts ? `import cors from 'cors';\n` : `const cors = require('cors');\n`;
        server = importCors + server.replace(/const app = express\(\);/, (app) => `${app}\napp.use(cors(corsOptions));`);
    }
    fs.writeFileSync(serverPath, `${importServer}${importSql}${importCreate}\n${server}`);
}