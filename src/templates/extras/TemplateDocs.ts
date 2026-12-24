// templates/TemplateDocs.ts
import * as fs from 'fs';
import * as path from 'path';

export function generateDocs(projectPath: string, framework: string) {
    const docsPath = path.join(projectPath, 'docs');
    fs.mkdirSync(docsPath, { recursive: true });

    generateRailwayDoc(docsPath, framework);
    generateRenderDoc(docsPath, framework);
    generateFlyioDoc(docsPath, framework);
    generateHerokuDoc(docsPath, framework);
    generateDockerDoc(docsPath, framework);  // melhorado
    generateEnvDoc(docsPath, framework);
    // generateContainerDoc removido
}

// ==============================
// HELPERS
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

function getRuntime(framework: string): string {
    switch (framework) {
        case 'typescript':
        case 'javascript': return 'Node.js';
        case 'java':       return 'Java (Spark Framework)';
        case 'javaspring': return 'Java (Spring Boot)';
        case 'php':        return 'PHP (Slim Framework)';
        case 'csharp':     return 'C# (ASP.NET Core)';
        default:           return 'Node.js';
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

// ==============================
// RAILWAY
// ==============================

function generateRailwayDoc(docsPath: string, framework: string) {
    const port = getPort(framework);
    const runtime = getRuntime(framework);

    const content = `# Deploy no Railway

> Runtime: ${runtime} | Porta: ${port}

## Pré-requisitos

- Conta no [Railway](https://railway.app)
- Projeto no GitHub

---

## Passo a passo

### 1. Suba o projeto pro GitHub

\`\`\`bash
git init
git add .
git commit -m "first commit"
git remote add origin https://github.com/seu-usuario/seu-repo.git
git push -u origin main
\`\`\`

### 2. Crie um projeto no Railway

1. Acesse [railway.app](https://railway.app) e faça login
2. Clique em **New Project**
3. Escolha **Deploy from GitHub repo**
4. Selecione o repositório

### 3. Configure o banco de dados

1. No painel do projeto, clique em **New**
2. Escolha **Database → MySQL**
3. O Railway vai gerar as variáveis de conexão automaticamente

### 4. Configure as variáveis de ambiente

No painel do serviço, vá em **Variables** e adicione:

\`\`\`
DB_HOST=       # gerado pelo Railway ao adicionar MySQL
DB_USER=       # gerado pelo Railway
DB_PASSWORD=   # gerado pelo Railway
DB_NAME=       # gerado pelo Railway
JWT_SECRET=    # uma string longa e aleatória
PORT=${port}
\`\`\`

### 5. Deploy

O Railway detecta o \`railway.toml\` e faz o deploy automaticamente a cada push na branch \`main\`.

---

## Domínio

No painel do serviço, vá em **Settings → Networking → Generate Domain** para obter uma URL pública gratuita.

---

## Logs

Acesse a aba **Deployments** e clique no deploy para ver os logs em tempo real.
`;

    writeFile(docsPath, 'deploy-railway.md', content);
}

// ==============================
// RENDER
// ==============================

function generateRenderDoc(docsPath: string, framework: string) {
    const port = getPort(framework);
    const runtime = getRuntime(framework);
    const buildCommand = getBuildCommand(framework);
    const startCommand = getStartCommand(framework);

    const content = `# Deploy no Render

> Runtime: ${runtime} | Porta: ${port}

## Pré-requisitos

- Conta no [Render](https://render.com)
- Projeto no GitHub

---

## Passo a passo

### 1. Suba o projeto pro GitHub

\`\`\`bash
git init
git add .
git commit -m "first commit"
git remote add origin https://github.com/seu-usuario/seu-repo.git
git push -u origin main
\`\`\`

### 2. Crie um Web Service

1. Acesse [render.com](https://render.com) e faça login
2. Clique em **New → Web Service**
3. Conecte o repositório do GitHub
4. Configure:
   - **Build Command:** \`${buildCommand}\`
   - **Start Command:** \`${startCommand}\`

### 3. Configure o banco de dados

1. No painel, clique em **New → PostgreSQL** (ou MySQL via External DB)
2. Copie a connection string gerada

### 4. Configure as variáveis de ambiente

Na aba **Environment** do serviço, adicione:

\`\`\`
DB_HOST=
DB_USER=
DB_PASSWORD=
DB_NAME=
JWT_SECRET=
PORT=${port}
\`\`\`

### 5. Deploy

O Render faz deploy automático a cada push na branch \`main\`.

O \`render.yaml\` na raiz do projeto já define toda a configuração — o Render detecta automaticamente.

---

## Plano gratuito

O free tier do Render pausa o serviço após 15 minutos de inatividade. Para produção, use o plano Starter ($7/mês).

---

## Logs

Acesse o serviço → aba **Logs** para acompanhar em tempo real.
`;

    writeFile(docsPath, 'deploy-render.md', content);
}

// ==============================
// FLY.IO
// ==============================

function generateFlyioDoc(docsPath: string, framework: string) {
    const port = getPort(framework);
    const runtime = getRuntime(framework);

    const content = `# Deploy no Fly.io

> Runtime: ${runtime} | Porta: ${port}

## Pré-requisitos

- Conta no [Fly.io](https://fly.io)
- Fly CLI instalado

---

## Instalar o Fly CLI

\`\`\`bash
# macOS / Linux
curl -L https://fly.io/install.sh | sh

# Windows
pwsh -Command "iwr https://fly.io/install.ps1 -useb | iex"
\`\`\`

---

## Passo a passo

### 1. Login

\`\`\`bash
fly auth login
\`\`\`

### 2. Inicializar o app

\`\`\`bash
fly launch
\`\`\`

O Fly detecta o \`fly.toml\` e o \`Dockerfile\` automaticamente.
Quando perguntar se quer sobrescrever o \`fly.toml\`, responda **não**.

### 3. Configure o banco de dados

\`\`\`bash
fly mysql create
\`\`\`

Ou use um banco externo (PlanetScale, Railway, etc).

### 4. Configure as variáveis de ambiente

\`\`\`bash
fly secrets set DB_HOST=seu_host
fly secrets set DB_USER=seu_user
fly secrets set DB_PASSWORD=sua_senha
fly secrets set DB_NAME=seu_banco
fly secrets set JWT_SECRET=sua_chave_secreta
\`\`\`

### 5. Deploy

\`\`\`bash
fly deploy
\`\`\`

---

## Região

O \`fly.toml\` está configurado para \`gru\` (São Paulo). Para outras regiões:

\`\`\`bash
fly platform regions
\`\`\`

---

## Logs

\`\`\`bash
fly logs
\`\`\`

---

## Escalar

\`\`\`bash
fly scale count 2      # 2 instâncias
fly scale memory 512   # 512mb por instância
\`\`\`
`;

    writeFile(docsPath, 'deploy-flyio.md', content);
}

// ==============================
// HEROKU
// ==============================

function generateHerokuDoc(docsPath: string, framework: string) {
    const port = getPort(framework);
    const runtime = getRuntime(framework);

    const content = `# Deploy no Heroku

> Runtime: ${runtime} | Porta: ${port}

## Pré-requisitos

- Conta no [Heroku](https://heroku.com)
- Heroku CLI instalado

---

## Instalar o Heroku CLI

\`\`\`bash
# macOS
brew tap heroku/brew && brew install heroku

# Ubuntu / Debian
curl https://cli-assets.heroku.com/install-ubuntu.sh | sh

# Windows
# Baixe o installer em: https://devcenter.heroku.com/articles/heroku-cli
\`\`\`

---

## Passo a passo

### 1. Login

\`\`\`bash
heroku login
\`\`\`

### 2. Criar o app

\`\`\`bash
heroku create nome-do-seu-app
\`\`\`

### 3. Adicionar banco de dados

\`\`\`bash
heroku addons:create jawsdb:kitefin   # MySQL gratuito
# ou
heroku addons:create heroku-postgresql:essential-0   # PostgreSQL
\`\`\`

### 4. Configure as variáveis de ambiente

\`\`\`bash
heroku config:set DB_HOST=seu_host
heroku config:set DB_USER=seu_user
heroku config:set DB_PASSWORD=sua_senha
heroku config:set DB_NAME=seu_banco
heroku config:set JWT_SECRET=sua_chave_secreta
\`\`\`

### 5. Deploy

\`\`\`bash
git push heroku main
\`\`\`

O Heroku detecta o \`Procfile\` automaticamente para saber como iniciar o app.

---

## Logs

\`\`\`bash
heroku logs --tail
\`\`\`

---

## Observação

O plano gratuito do Heroku foi descontinuado. O plano mais barato é o **Eco** ($5/mês para o dyno + $5/mês para o banco).
`;

    writeFile(docsPath, 'deploy-heroku.md', content);
}

// ==============================
// DOCKER LOCAL (reescrito)
// ==============================

function generateDockerDoc(docsPath: string, framework: string) {
    const port = getPort(framework);
    const runtime = getRuntime(framework);

    const content = `# Docker — Guia completo

> Runtime: ${runtime} | Porta: ${port}

O projeto já vem com \`Dockerfile\` e \`docker-compose.yml\` prontos na raiz.

---

## Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) instalado
- [Docker Compose](https://docs.docker.com/compose/install/) instalado

---

## Subir o ambiente

\`\`\`bash
docker compose up --build
\`\`\`

Isso vai:
1. Buildar a imagem da aplicação
2. Subir o container MySQL
3. Subir o container da API
4. Conectar os dois via rede interna

A API estará em: \`http://localhost:${port}\`

---

## Comandos do dia a dia

\`\`\`bash
docker compose up --build -d       # subir em background
docker compose down                # parar e remover containers
docker compose down -v             # parar e remover containers + volumes (apaga dados do banco)
docker compose restart             # reiniciar todos os serviços
docker compose restart app         # reiniciar só a aplicação
docker compose ps                  # ver status dos containers
\`\`\`

---

## Logs

\`\`\`bash
docker compose logs -f             # todos os serviços
docker compose logs -f app         # só a aplicação
docker compose logs -f db          # só o banco
docker compose logs --tail=100 app # últimas 100 linhas
\`\`\`

---

## Variáveis de ambiente

As variáveis estão no \`docker-compose.yml\`. Para usar um \`.env\` externo:

\`\`\`bash
docker compose --env-file .env up --build
\`\`\`

---

## Acessar o banco pelo terminal

\`\`\`bash
docker compose exec db mysql -u root -p
\`\`\`

---

## Rebuild após mudanças no código

\`\`\`bash
docker compose up --build
\`\`\`

Para forçar rebuild do zero (sem cache):

\`\`\`bash
docker compose build --no-cache
docker compose up
\`\`\`

---

## Troubleshooting

### Container congela / não responde

\`\`\`bash
# Forçar parada e reiniciar
docker compose kill app
docker compose up app -d

# Se continuar travado, remover e recriar
docker compose rm -f app
docker compose up app --build -d
\`\`\`

### Container fica reiniciando sozinho (restart loop)

\`\`\`bash
# Ver o motivo do crash
docker compose logs --tail=50 app

# Ver saída de erro detalhada
docker inspect $(docker compose ps -q app) | grep -A 10 "State"
\`\`\`

Causas comuns:
- Variável de ambiente faltando (ex: \`DB_HOST\` vazio)
- Banco ainda não subiu quando a app tentou conectar — adicione \`depends_on\` com \`condition: service_healthy\` no \`docker-compose.yml\`
- Porta já ocupada na máquina — troque a porta no compose

### Porta já em uso

\`\`\`bash
# Ver qual processo está usando a porta
lsof -i :${port}

# Matar o processo
kill -9 <PID>
\`\`\`

### Banco não conecta

\`\`\`bash
# Verificar se o container do banco está rodando
docker compose ps db

# Testar conexão de dentro do container da app
docker compose exec app ping db

# Acessar o banco manualmente pra verificar
docker compose exec db mysql -u root -p -e "SHOW DATABASES;"
\`\`\`

### Sem espaço em disco

\`\`\`bash
# Ver quanto Docker está ocupando
docker system df

# Limpar imagens, containers e volumes não usados
docker system prune -a

# Limpar só volumes órfãos
docker volume prune
\`\`\`

---

## Backup do banco de dados

### Exportar (dump)

\`\`\`bash
# Dump completo do banco
docker compose exec db mysqldump -u root -proot meu_banco > backup.sql

# Dump com data no nome do arquivo
docker compose exec db mysqldump -u root -proot meu_banco > backup_$(date +%Y%m%d_%H%M%S).sql
\`\`\`

### Importar (restore)

\`\`\`bash
# Restaurar a partir de um backup
docker compose exec -T db mysql -u root -proot meu_banco < backup.sql
\`\`\`

### Automatizar backup diário (cron)

\`\`\`bash
# Editar o crontab
crontab -e

# Adicionar linha para backup todo dia às 3h da manhã
0 3 * * * cd /caminho/do/projeto && docker compose exec -T db mysqldump -u root -proot meu_banco > backups/backup_$(date +\\%Y\\%m\\%d).sql
\`\`\`

---

## Imagens úteis para adicionar ao stack

### Grafana + Prometheus — monitoramento e métricas

\`\`\`yaml
# Adicionar no docker-compose.yml

  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    ports:
      - "9090:9090"
    restart: unless-stopped

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana
    depends_on:
      - prometheus
    restart: unless-stopped
\`\`\`

Acesse o Grafana em: \`http://localhost:3001\` (usuário: \`admin\` / senha: \`admin\`)

---

### k6 — testes de carga e performance

\`\`\`yaml
  k6:
    image: grafana/k6:latest
    volumes:
      - ./tests/load:/scripts
    command: run /scripts/load-test.js
    depends_on:
      - app
\`\`\`

Exemplo de script \`tests/load/load-test.js\`:

\`\`\`javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,        // 10 usuários simultâneos
  duration: '30s' // por 30 segundos
};

export default function () {
  const res = http.get('http://app:${port}/');
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
\`\`\`

Rodar:
\`\`\`bash
docker compose run k6
\`\`\`

---

### Mailpit — servidor de e-mail local para testes

\`\`\`yaml
  mailpit:
    image: axllent/mailpit:latest
    ports:
      - "1025:1025"   # SMTP
      - "8025:8025"   # Interface web
    restart: unless-stopped
\`\`\`

Acesse em: \`http://localhost:8025\` — todos os e-mails enviados pela app aparecem aqui sem sair da máquina.

---

### Redis — cache e filas

\`\`\`yaml
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped
\`\`\`

---

### pgAdmin — interface visual para PostgreSQL

\`\`\`yaml
  pgadmin:
    image: dpage/pgadmin4:latest
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@admin.com
      PGADMIN_DEFAULT_PASSWORD: admin
    ports:
      - "5050:80"
    restart: unless-stopped
\`\`\`

Acesse em: \`http://localhost:5050\`

---

### Portainer — gerenciar containers via interface web

\`\`\`yaml
  portainer:
    image: portainer/portainer-ce:latest
    ports:
      - "9000:9000"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - portainer_data:/data
    restart: unless-stopped
\`\`\`

Acesse em: \`http://localhost:9000\` — visualize, inicie, pare e inspecione containers sem usar o terminal.

---

## Lembrete de volumes

Se adicionar novos volumes no compose, declare-os no final do arquivo:

\`\`\`yaml
volumes:
  db_data:
  grafana_data:
  redis_data:
  portainer_data:
\`\`\`
`;

    writeFile(docsPath, 'docker.md', content);
}

// ==============================
// VARIÁVEIS DE AMBIENTE
// ==============================

function generateEnvDoc(docsPath: string, framework: string) {
    const runtime = getRuntime(framework);

    const content = `# Variáveis de Ambiente

> Runtime: ${runtime}

Guia de todas as variáveis do \`.env\` e onde configurá-las em cada plataforma.

---

## Variáveis do projeto

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| \`PORT\` | Porta que a aplicação vai escutar | \`3000\` |
| \`DB_HOST\` | Endereço do banco de dados | \`localhost\` |
| \`DB_USER\` | Usuário do banco | \`root\` |
| \`DB_PASSWORD\` | Senha do banco | \`minhasenha\` |
| \`DB_NAME\` | Nome do banco de dados | \`meu_banco\` |
| \`JWT_SECRET\` | Chave secreta para assinar tokens JWT | string longa e aleatória |

---

## Como configurar por plataforma

### Railway

O Railway **não lê o \`.env\` do repositório**. As variáveis são configuradas direto no painel:

1. Crie o projeto e adicione um novo serviço
2. No serviço, vá em **Variables**
3. Clique em **Raw Editor**
4. Cole todas as variáveis de uma vez no formato \`CHAVE=VALOR\`:

\`\`\`
PORT=
DB_HOST=
DB_USER=
DB_PASSWORD=
DB_NAME=
JWT_SECRET=
\`\`\`


---

## Gerar um JWT_SECRET seguro

\`\`\`bash
# Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# OpenSSL
openssl rand -hex 64
\`\`\`

---

## Onde configurar por plataforma

### Railway
Painel do serviço → aba **Variables** → Add Variable

### Render
Painel do serviço → aba **Environment** → Add Environment Variable

### Fly.io
\`\`\`bash
fly secrets set NOME_DA_VARIAVEL=valor
fly secrets list   # listar todas
\`\`\`

### Heroku
\`\`\`bash
heroku config:set NOME_DA_VARIAVEL=valor
heroku config      # listar todas
\`\`\`

### Docker Compose (local)
Edite diretamente o \`docker-compose.yml\` na seção \`environment\`, ou use:

\`\`\`bash
docker compose --env-file .env up
\`\`\`

---

## Boas práticas

- **Nunca** suba o \`.env\` pro GitHub — ele já está no \`.gitignore\`
- Use o \`.env.example\` como referência para o time
- JWT_SECRET deve ter no mínimo 32 caracteres
- Em produção, use senhas fortes para o banco
`;

    writeFile(docsPath, 'variaveis-ambiente.md', content);
}

// ==============================
// HELPER
// ==============================

function writeFile(docsPath: string, fileName: string, content: string) {
    fs.writeFileSync(path.join(docsPath, fileName), content);
}