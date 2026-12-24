// templates/database/orm/php.ts
import * as fs from 'fs';
import * as path from 'path';
import type { Driver } from '../TemplateDriver';

export type ORMPHP = 'eloquent' | 'doctrine';

export function suportaDriverPHP(orm: ORMPHP, driver: Driver): boolean {
    return !(orm === 'eloquent' && driver === 'oracle');
}

export function generateORMPHP(projectPath: string, driver: Driver, orm: ORMPHP) {
    if (!suportaDriverPHP(orm, driver)) throw new Error(`${orm} não suporta ${driver} neste gerador`);
    const em = (a: string) => path.join(projectPath, a);
    const porta = { mysql: 3306, mariadb: 3306, postgres: 5432, mssql: 1433, oracle: 1521, sqlite: 0 }[driver];
    const nome = orm === 'eloquent'
        ? { mysql: 'mysql', mariadb: 'mariadb', postgres: 'pgsql', sqlite: 'sqlite', mssql: 'sqlsrv', oracle: '' }[driver]
        : { mysql: 'pdo_mysql', mariadb: 'pdo_mysql', postgres: 'pdo_pgsql', sqlite: 'pdo_sqlite', mssql: 'pdo_sqlsrv', oracle: 'oci8' }[driver];
    const banco = orm === 'eloquent' ? 'database' : 'dbname';
    const usuario = orm === 'eloquent' ? 'username' : 'user';
    const params = driver === 'sqlite'
        ? `    'driver' => '${nome}',
    '${orm === 'eloquent' ? 'database' : 'path'}' => __DIR__ . '/../database.sqlite',`
        : `    'driver' => '${nome}',
    'host' => $_ENV['DB_HOST'] ?? 'localhost',
    'port' => $_ENV['DB_PORT'] ?? ${porta},
    '${banco}' => $_ENV['DB_NAME'] ?? 'meu_banco',
    '${usuario}' => $_ENV['DB_USER'] ?? '',
    'password' => $_ENV['DB_PASSWORD'] ?? '',`;

    const config = orm === 'eloquent'
        ? `<?php

use Illuminate\\Database\\Capsule\\Manager as Capsule;

$capsule = new Capsule();
$capsule->addConnection([
${params}
]);
$capsule->setAsGlobal();
$capsule->bootEloquent();
`
        : `<?php

use Doctrine\\DBAL\\DriverManager;
use Doctrine\\ORM\\EntityManager;
use Doctrine\\ORM\\ORMSetup;

$config = ORMSetup::createAttributeMetadataConfiguration([__DIR__ . '/../app/Models'], true);
$connection = DriverManager::getConnection([
${params}
], $config);
$entityManager = new EntityManager($connection, $config);
`;

    const composer = JSON.parse(fs.readFileSync(em('composer.json'), 'utf8'));
    Object.assign(composer.require, orm === 'eloquent'
        ? { 'illuminate/database': '^11.0' }
        : { 'doctrine/orm': '^3.0', 'doctrine/dbal': '^4.0', 'symfony/cache': '^7.0', 'symfony/var-exporter': '^7.0' });
    // sqlite do Eloquent exige que o arquivo já exista
    if (driver === 'sqlite') fs.writeFileSync(em('database.sqlite'), '');
    fs.writeFileSync(em('composer.json'), JSON.stringify(composer, null, 2));

    fs.mkdirSync(em('config'), { recursive: true });
    fs.writeFileSync(em('config/database.php'), config);

    const index = em('public/index.php');
    fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace('$dotenv->load();',
        () => `$dotenv->load();\n\nrequire __DIR__ . '/../config/database.php';`));
}