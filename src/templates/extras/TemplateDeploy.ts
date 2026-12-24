// templates/TemplateDeploy.ts
// Só o esqueleto: o usuário preenche os "" com os dados do projeto dele.
import * as fs from 'fs';
import * as path from 'path';

export function generateDeployFiles(projectPath: string, framework: string, platform: string) {
    const quer = (p: string) => platform === p || platform === 'all';

    if (quer('railway')) generateRailway(projectPath);
    if (quer('render')) generateRender(projectPath);
    if (quer('flyio')) generateFlyio(projectPath);
    if (quer('heroku')) generateProcfile(projectPath);
    if (quer('compose')) generateDockerCompose(projectPath);
    if (quer('aws')) generateAws(projectPath);
}

// ==============================
// RAILWAY
// ==============================

function generateRailway(projectPath: string) {
    const content = `[build]
builder = ""
buildCommand = ""

[deploy]
startCommand = ""
restartPolicyType = ""
restartPolicyMaxRetries = ""
`;

    writeFile(projectPath, 'railway.toml', content);
}

// ==============================
// RENDER
// ==============================

function generateRender(projectPath: string) {
    const content = `services:
  - type: ""
    name: ""
    runtime: ""
    buildCommand: ""
    startCommand: ""
    envVars:
      - key: DB_HOST
        value: ""
      - key: DB_USER
        value: ""
      - key: DB_PASSWORD
        value: ""
      - key: DB_NAME
        value: ""
      - key: JWT_SECRET
        value: ""
    autoDeploy: ""
`;

    writeFile(projectPath, 'render.yaml', content);
}

// ==============================
// FLY.IO
// ==============================

function generateFlyio(projectPath: string) {
    const content = `app = ""
primary_region = ""

[build]

[http_service]
  internal_port = ""
  force_https = ""
  auto_stop_machines = ""
  auto_start_machines = ""
  min_machines_running = ""

[[vm]]
  memory = ""
  cpu_kind = ""
  cpus = ""
`;

    writeFile(projectPath, 'fly.toml', content);
}

// ==============================
// PROCFILE (Heroku e compatíveis)
// ==============================

function generateProcfile(projectPath: string) {
    const content = `web: ""
`;

    writeFile(projectPath, 'Procfile', content);
}

// ==============================
// DOCKER COMPOSE
// ==============================

function generateDockerCompose(projectPath: string) {
    const content = `services:
  app:
    build: ""
    ports:
      - ""
    environment:
      - DB_HOST=""
      - DB_USER=""
      - DB_PASSWORD=""
      - DB_NAME=""
      - JWT_SECRET=""
    depends_on:
      - db
    restart: ""

  db:
    image: ""
    environment:
      MYSQL_ROOT_PASSWORD: ""
      MYSQL_DATABASE: ""
    ports:
      - ""
    volumes:
      - db_data:/var/lib/mysql
    restart: ""

volumes:
  db_data:
`;

    writeFile(projectPath, 'docker-compose.yml', content);
}

// ==============================
// AWS (Elastic Beanstalk)
// ==============================

function generateAws(projectPath: string) {
    // o EB CLI lê de .elasticbeanstalk/config.yml: o usuário move pra lá
    writeFile(projectPath, 'aws-config.yml',
        `global:\n  application_name: ""\n  default_platform: ""\n  default_region: ""\n`);
    // sem isto, o Beanstalk usaria o docker-compose.yml no lugar do Dockerfile
    writeFile(projectPath, '.ebignore', 'node_modules\ntarget\nvendor\nbin\nobj\n.env\ndocker-compose.yml\n');
}

// ==============================
// HELPER
// ==============================

function writeFile(projectPath: string, filePath: string, content: string) {
    fs.writeFileSync(path.join(projectPath, filePath), content);
}