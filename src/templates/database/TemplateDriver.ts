// templates/TemplateDriver.ts
import * as fs from 'fs';
import * as path from 'path';

export type Driver = 'mysql' | 'postgres' | 'sqlite' | 'mariadb' | 'oracle' | 'mssql';

export type ORM = 'typeorm' | 'sequelize' | '' | '' | '';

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
    database: process.env.DB_NAME || 'database.sqlite',`;
    }
    const banco = driver === 'oracle' ? 'serviceName' : 'database';
    const extra = driver === 'mssql' ? `\n    options: { trustServerCertificate: true },` : '';
    return `    type: '${driver}',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || ${PORTAS[driver]}),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ${banco}: process.env.DB_NAME,${extra}`;
}

export function generateORM(projectPath: string, driver: Driver, framework: 'typescript' | 'javascript') {
    const ts = framework === 'typescript';

    // package.json: troca o mysql2 fixo pelo driver escolhido
    const pkgPath = path.join(projectPath, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    delete pkg.dependencies.mysql2;
    pkg.dependencies[driverSQL(driver)] = 'latest';
    pkg.dependencies.typeorm = '^1.0.0';
    pkg.dependencies['reflect-metadata'] = 'latest';
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));

    const imports = ts
        ? `import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';

export const AppDataSource`
        : `require('reflect-metadata');
require('dotenv').config();
const { DataSource } = require('typeorm');

const AppDataSource`;

    // no JS as entidades são EntitySchema, sem decorators
    const dataSource = `${imports} = new DataSource({
${conexao(driver)}
    entities: [__dirname + '/entities/*.${ts ? '{ts,js}' : 'js'}'],
    synchronize: false
});
${ts ? '' : '\nmodule.exports = { AppDataSource };\n'}`;

    fs.mkdirSync(path.join(projectPath, 'src/entities'), { recursive: true });
    fs.writeFileSync(path.join(projectPath, `src/data-source.${ts ? 'ts' : 'js'}`), dataSource);

    // server: só sobe a API depois de conectar no banco
    const serverPath = path.join(projectPath, ts ? 'src/server.ts' : 'server.js');
    const importServer = ts
        ? `import { AppDataSource } from './data-source';`
        : `const { AppDataSource } = require('./src/data-source');`;
    const server = fs.readFileSync(serverPath, 'utf8')
        .replace(/(app\.listen\([\s\S]*\}\));/, 'AppDataSource.initialize()\n    .then(() => $1)\n    .catch(console.error);');
    fs.writeFileSync(serverPath, `${importServer}\n${server}`);
}