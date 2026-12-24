// templates/database/orm/csharp.ts
import * as fs from 'fs';
import * as path from 'path';
import type { Driver } from '../TemplateDriver';

export type ORMCSharp = 'entity-framework' | 'dapper';

const EF: Record<Driver, [string, string]> = {
    mysql: ['Pomelo.EntityFrameworkCore.MySql', 'UseMySql(cs, ServerVersion.AutoDetect(cs))'],
    mariadb: ['Pomelo.EntityFrameworkCore.MySql', 'UseMySql(cs, ServerVersion.AutoDetect(cs))'],
    postgres: ['Npgsql.EntityFrameworkCore.PostgreSQL', 'UseNpgsql(cs)'],
    sqlite: ['Microsoft.EntityFrameworkCore.Sqlite', 'UseSqlite(cs)'],
    mssql: ['Microsoft.EntityFrameworkCore.SqlServer', 'UseSqlServer(cs)'],
    oracle: ['Oracle.EntityFrameworkCore', 'UseOracle(cs)']
};

// pacote, versão, using, classe da conexão
const ADO: Record<Driver, [string, string, string, string]> = {
    mysql: ['MySqlConnector', '2.*', 'MySqlConnector', 'MySqlConnection'],
    mariadb: ['MySqlConnector', '2.*', 'MySqlConnector', 'MySqlConnection'],
    postgres: ['Npgsql', '8.*', 'Npgsql', 'NpgsqlConnection'],
    sqlite: ['Microsoft.Data.Sqlite', '8.*', 'Microsoft.Data.Sqlite', 'SqliteConnection'],
    mssql: ['Microsoft.Data.SqlClient', '5.*', 'Microsoft.Data.SqlClient', 'SqlConnection'],
    oracle: ['Oracle.ManagedDataAccess.Core', '23.*', 'Oracle.ManagedDataAccess.Client', 'OracleConnection']
};

const CONEXAO: Record<Driver, string> = {
    mysql: 'Server=localhost;Database=meu_banco;User=root;Password=;',
    mariadb: 'Server=localhost;Database=meu_banco;User=root;Password=;',
    postgres: 'Host=localhost;Database=meu_banco;Username=postgres;Password=;',
    sqlite: 'Data Source=database.sqlite',
    mssql: 'Server=localhost;Database=meu_banco;User Id=sa;Password=;TrustServerCertificate=True;',
    oracle: 'Data Source=localhost:1521/XEPDB1;User Id=system;Password=;'
};

export function generateORMCSharp(projectPath: string, projectName: string, driver: Driver, orm: ORMCSharp) {
    const em = (a: string) => path.join(projectPath, a);
    const pacote = (n: string, v: string) => `    <PackageReference Include="${n}" Version="${v}" />\n`;
    const [pkgEf, use] = EF[driver];
    const [pkgAdo, versaoAdo, ns, classe] = ADO[driver];

    const pacotes = orm === 'entity-framework'
        ? pacote('Microsoft.EntityFrameworkCore', '8.*') + pacote(pkgEf, '8.*')
        : pacote('Dapper', '2.*') + pacote(pkgAdo, versaoAdo);
    const csproj = em(`${projectName}.csproj`);
    fs.writeFileSync(csproj, fs.readFileSync(csproj, 'utf8')
        .replace(/[ \t]*<PackageReference Include="(Pomelo\.)?[^"]*EntityFrameworkCore[^"]*"[^\n]*\n/g, '')
        .replace(/<ItemGroup>\r?\n/, m => m + pacotes));

    const registro = orm === 'entity-framework'
        ? `builder.Services.AddDbContext<App.Data.AppDbContext>(o => o.${use});`
        : `builder.Services.AddScoped<System.Data.IDbConnection>(_ => new ${ns}.${classe}(cs));`;
    const program = em('Program.cs');
    const usings = orm === 'entity-framework' ? 'using Microsoft.EntityFrameworkCore;\n\n' : '';
    fs.writeFileSync(program, usings + fs.readFileSync(program, 'utf8').replace('var app = builder.Build();',
        () => `var cs = builder.Configuration.GetConnectionString("DefaultConnection")!;\n${registro}\nvar app = builder.Build();`));

    const settings = em('appsettings.json');
    fs.writeFileSync(settings, fs.readFileSync(settings, 'utf8')
        .replace(/("DefaultConnection":\s*)"[^"]*"/, (_, chave) => chave + JSON.stringify(CONEXAO[driver])));

    if (orm === 'entity-framework') {
        fs.mkdirSync(em('Data'), { recursive: true });
        fs.writeFileSync(em('Data/AppDbContext.cs'), `using Microsoft.EntityFrameworkCore;

namespace App.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
}
`);
    }
}