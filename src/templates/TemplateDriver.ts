// templates/TemplateDriver.ts
import * as fs from 'fs';
import * as path from 'path';

export type Driver = 'mysql' | 'postgres' | 'sqlite' | 'mariadb' | 'oracle' | 'mssql';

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

const PORTAS: Record<Exclude<Driver, 'sqlite'>, number> = {
    mysql: 3306, mariadb: 3306, postgres: 5432, oracle: 1521, mssql: 1433
};

function conexao(driver: Driver): string {
    if (driver === 'sqlite') {
        return `    type: 'better-sqlite3',
    database: DB_DATABASE || 'database.sqlite',`;
    }
    const banco = driver === 'oracle' ? 'serviceName' : 'database';
    const extra = driver === 'mssql' ? `\n    options: { trustServerCertificate: true },` : '';
    return `    type: '${driver}',
    host: DB_HOST,
    port: DB_PORT,
    username: DB_USER,
    password: DB_PASSWORD,
    ${banco}: DB_DATABASE,${extra}`;
}

// cria o banco antes do TypeORM conectar (só MySQL e MariaDB)
function scriptCreateDB(ts: boolean): string {
    const nomes = 'DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE';
    const imports = ts
        ? `import mysql2 from 'mysql2/promise';
import { ${nomes} } from './env-config';

export async function createDB(): Promise<string> {`
        : `const mysql2 = require('mysql2/promise');
const { ${nomes} } = require('./env-config');

async function createDB() {`;

    return `${imports}
    if (!DB_HOST || !DB_USER || !DB_PASSWORD || !DB_DATABASE) {
        throw new Error('albertool-db: variáveis de ambiente faltando — verifique DB_HOST, DB_USER, DB_PASSWORD, DB_NAME');
    }

    const conn = await mysql2.createConnection({
        host: DB_HOST,
        port: DB_PORT,
        user: DB_USER,
        password: DB_PASSWORD,
    });

    await conn.query(\`CREATE DATABASE IF NOT EXISTS \\\`\${DB_DATABASE}\\\`\`);
    await conn.end();

    console.log(\`albertool-db: banco "\${DB_DATABASE}" pronto\`);
    return DB_DATABASE;
}
${ts ? '' : '\nmodule.exports = { createDB };\n'}`;
}

export function generateORM(projectPath: string, driver: Driver, framework: 'typescript' | 'javascript') {
    const ts = framework === 'typescript';
    const ext = ts ? 'ts' : 'js';

    // package.json: troca o mysql2 fixo pelo driver escolhido
    const pkgPath = path.join(projectPath, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    delete pkg.dependencies.mysql2;
    const criaBanco = driver === 'mysql' || driver === 'mariadb';
    if (criaBanco) pkg.dependencies.mysql2 = 'latest';
    pkg.dependencies[driverSQL(driver)] = 'latest';
    pkg.dependencies.typeorm = '^1.0.0';
    pkg.dependencies['reflect-metadata'] = 'latest';
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));

    const porta = driver === 'sqlite' ? 0 : PORTAS[driver];
    const nomes = driver === 'sqlite' ? 'DB_DATABASE' : 'DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE';

    const envConfig = `${ts ? "import 'dotenv/config';" : "require('dotenv').config();"}

${ts ? 'export ' : ''}const DB_HOST = process.env.DB_HOST || 'localhost';
${ts ? 'export ' : ''}const DB_PORT = Number(process.env.DB_PORT || ${porta});
${ts ? 'export ' : ''}const DB_USER = process.env.DB_USER;
${ts ? 'export ' : ''}const DB_PASSWORD = process.env.DB_PASSWORD;
${ts ? 'export ' : ''}const DB_DATABASE = process.env.DB_NAME;
${ts ? '' : '\nmodule.exports = { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE };\n'}`;

    const imports = ts
        ? `import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { ${nomes} } from './env-config';

export const AppDataSource`
        : `require('reflect-metadata');
const { DataSource } = require('typeorm');
const { ${nomes} } = require('./env-config');

const AppDataSource`;

    const dataSource = `${imports} = new DataSource({
${conexao(driver)}
    synchronize: false,
    entities: [], // adicione suas entidades aqui
    logging: false,
    migrations: [__dirname + '/../migrations/*.${ts ? '{ts,js}' : 'js'}'],
});
${ts ? '' : '\nmodule.exports = { AppDataSource };\n'}`;

    const configPath = path.join(projectPath, 'src/config');
    fs.mkdirSync(configPath, { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'src/migrations'), { recursive: true });
    fs.writeFileSync(path.join(configPath, `env-config.${ext}`), envConfig);
    fs.writeFileSync(path.join(configPath, `data-source.${ext}`), dataSource);

    if (criaBanco) {
        fs.writeFileSync(path.join(configPath, `create-db.${ext}`), scriptCreateDB(ts));
    }

    // server: só sobe a API depois de conectar no banco
    const serverPath = path.join(projectPath, ts ? 'src/server.ts' : 'server.js');
    const importServer = ts
        ? `import { AppDataSource } from './config/data-source';`
        : `const { AppDataSource } = require('./src/config/data-source');`;
    const importCreate = !criaBanco ? '' : ts
        ? `import { createDB } from './config/create-db';\n`
        : `const { createDB } = require('./src/config/create-db');\n`;
    const conectar = criaBanco
        ? 'createDB()\n    .then(() => AppDataSource.initialize())'
        : 'AppDataSource.initialize()';
    const server = fs.readFileSync(serverPath, 'utf8')
        .replace(/(app\.listen\([\s\S]*\}\));/, `${conectar}\n    .then(() => $1)\n    .catch(console.error);`);
    fs.writeFileSync(serverPath, `${importCreate}${importServer}\n${server}`);
}