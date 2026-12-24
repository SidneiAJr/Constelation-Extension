// templates/TemplateDeploy.ts
import * as fs from 'fs';
import * as path from 'path';

export function generateDeployFiles(projectPath: string, framework: string, platform: string) {
    const port = getPort(framework);
    const startCommand = getStartCommand(framework);
    const buildCommand = getBuildCommand(framework);

    const quer = (p: string) => platform === p || platform === 'all';

    if (quer('railway')) generateRailway(projectPath, framework, port, startCommand, buildCommand);
    if (quer('render')) generateRender(projectPath, framework, port, startCommand, buildCommand);
    if (quer('flyio')) generateFlyio(projectPath, framework, port);
    if (quer('heroku')) generateProcfile(projectPath, framework, startCommand);
    if (quer('compose')) generateDockerCompose(projectPath, framework, port);
    if (quer('aws')) generateAws(projectPath);
}

function generateAws(projectPath: string) {
    writeFile(projectPath, '.elasticbeanstalk/config.yml',
        `global:\n  application_name: ${path.basename(projectPath)}\n  default_platform: Docker\n  default_region: sa-east-1\n`);
    // sem isto, o Beanstalk usaria o docker-compose.yml no lugar do Dockerfile
    writeFile(projectPath, '.ebignore', 'node_modules\ntarget\nvendor\nbin\nobj\n.env\ndocker-compose.yml\n');
}

// ==============================
// HELPERS — porta e comandos por framework
// ==============================

function getPort(framework: string): number {
    switch (framework) {
        case 'typescript':
        case 'javascript': return 3000;
        case 'java':
        case 'javaspring': return 8080;
        case 'php':
        case 'csharp':     return 80;
        default:           return 3000;
    }
}

function getStartCommand(framework: string): string {
    switch (framework) {
        case 'typescript':  return 'npm start';
        case 'javascript':  return 'npm start';
        case 'java':        return 'java -jar target/*.jar';
        case 'javaspring':  return 'java -jar target/*.jar';
        case 'php':         return 'php -S 0.0.0.0:80 -t public';
        case 'csharp':      return 'dotnet run';
        default:            return 'npm start';
    }
}

function getBuildCommand(framework: string): string {
    switch (framework) {
        case 'typescript':  return 'npm install && npm run build';
        case 'javascript':  return 'npm install';
        case 'java':        return 'mvn clean package -DskipTests';
        case 'javaspring':  return 'mvn clean package -DskipTests';
        case 'php':         return 'composer install --no-dev --optimize-autoloader';
        case 'csharp':      return 'dotnet publish -c Release -o out';
        default:            return 'npm install';
    }
}

// ==============================
// RAILWAY
// ==============================

function generateRailway(
    projectPath: string,
    framework: string,
    port: number,
    startCommand: string,
    buildCommand: string
) {
    let content = '';

    if (framework === 'typescript' || framework === 'javascript') {
        content = `[build]
builder = "NIXPACKS"
buildCommand = "${buildCommand}"

[deploy]
startCommand = "${startCommand}"
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 3

[[services]]
internalPort = ${port}
`;
    } else if (framework === 'java' || framework === 'javaspring') {
        content = `[build]
builder = "NIXPACKS"
buildCommand = "${buildCommand}"

[deploy]
startCommand = "${startCommand}"
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 3

[[services]]
internalPort = ${port}
`;
    } else if (framework === 'php') {
        content = `[build]
builder = "NIXPACKS"
buildCommand = "${buildCommand}"

[deploy]
startCommand = "${startCommand}"
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 3

[[services]]
internalPort = ${port}
`;
    } else if (framework === 'csharp') {
        content = `[build]
builder = "NIXPACKS"
buildCommand = "dotnet restore && dotnet publish -c Release -o out"

[deploy]
startCommand = "dotnet out/*.dll"
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 3

[[services]]
internalPort = ${port}
`;
    }

    writeFile(projectPath, 'railway.toml', content);
}

// ==============================
// RENDER
// ==============================

function generateRender(
    projectPath: string,
    framework: string,
    port: number,
    startCommand: string,
    buildCommand: string
) {
    let envVars = `    - key: DB_HOST
      sync: false
    - key: DB_USER
      sync: false
    - key: DB_PASSWORD
      sync: false
    - key: DB_NAME
      sync: false
    - key: JWT_SECRET
      sync: false`;

    let runtimeField = '';

    switch (framework) {
        case 'typescript':
        case 'javascript':
            runtimeField = 'runtime: node';
            break;
        case 'java':
        case 'javaspring':
            runtimeField = 'runtime: docker';
            break;
        case 'php':
            runtimeField = 'runtime: docker';
            break;
        case 'csharp':
            runtimeField = 'runtime: docker';
            break;
    }

    const content = `services:
  - type: web
    name: meu-backend
    ${runtimeField}
    buildCommand: "${buildCommand}"
    startCommand: "${startCommand}"
    envVars:
${envVars}
    autoDeploy: true
`;

    writeFile(projectPath, 'render.yaml', content);
}

// ==============================
// FLY.IO
// ==============================

function generateFlyio(projectPath: string, framework: string, port: number) {
    const content = `app = "meu-backend"
primary_region = "gru"

[build]

[http_service]
  internal_port = ${port}
  force_https = true
  auto_stop_machines = true
  auto_start_machines = true
  min_machines_running = 0

[[vm]]
  memory = "512mb"
  cpu_kind = "shared"
  cpus = 1
`;

    writeFile(projectPath, 'fly.toml', content);
}

// ==============================
// PROCFILE (Heroku e compatíveis)
// ==============================

function generateProcfile(projectPath: string, framework: string, startCommand: string) {
    let content = '';

    switch (framework) {
        case 'typescript':
        case 'javascript':
            content = `web: ${startCommand}\n`;
            break;
        case 'java':
        case 'javaspring':
            content = `web: ${startCommand}\n`;
            break;
        case 'php':
            content = `web: vendor/bin/heroku-php-apache2 public/\n`;
            break;
        case 'csharp':
            content = `web: dotnet run --urls http://0.0.0.0:$PORT\n`;
            break;
        default:
            content = `web: ${startCommand}\n`;
    }

    writeFile(projectPath, 'Procfile', content);
}

// ==============================
// DOCKER COMPOSE
// ==============================

function generateDockerCompose(projectPath: string, framework: string, port: number) {
    const content = `version: "3.8"

services:
  app:
    build: .
    ports:
      - "${port}:${port}"
    environment:
      - DB_HOST=db
      - DB_USER=root
      - DB_PASSWORD=root
      - DB_NAME=meu_banco
      - JWT_SECRET=troque_me
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: meu_banco
    ports:
      - "3306:3306"
    volumes:
      - db_data:/var/lib/mysql
    restart: unless-stopped

volumes:
  db_data:
`;

    writeFile(projectPath, 'docker-compose.yml', content);
}

// ==============================
// HELPER
// ==============================

function writeFile(projectPath: string, filePath: string, content: string) {
    const fullPath = path.join(projectPath, filePath);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fullPath, content);
}