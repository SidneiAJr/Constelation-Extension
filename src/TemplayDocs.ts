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
    generateDockerDoc(docsPath, framework);
    generateContainerDoc(docsPath, framework);
    generateEnvDoc(docsPath, framework);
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
// DOCKER LOCAL
// ==============================

function generateDockerDoc(docsPath: string, framework: string) {
    const port = getPort(framework);
    const runtime = getRuntime(framework);

    const content = `# Rodando com Docker Compose

> Runtime: ${runtime} | Porta: ${port}

O projeto já vem com \`Dockerfile\` e \`docker-compose.yml\` prontos na raiz.

---

## Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) instalado
- [Docker Compose](https://docs.docker.com/compose/install/) instalado

---

## Subir tudo com um comando

\`\`\`bash
docker compose up --build
\`\`\`

Isso vai:
1. Buildar a imagem da aplicação
2. Subir o container MySQL
3. Subir o container da API
4. Conectar os dois automaticamente

A API estará disponível em: \`http://localhost:${port}\`

---

## Rodar em background

\`\`\`bash
docker compose up --build -d
\`\`\`

---

## Parar os containers

\`\`\`bash
docker compose down
\`\`\`

---

## Ver logs

\`\`\`bash
docker compose logs -f         # todos os serviços
docker compose logs -f app     # só a aplicação
docker compose logs -f db      # só o banco
\`\`\`

---

## Rebuild após mudanças

\`\`\`bash
docker compose up --build
\`\`\`

---

## Variáveis de ambiente

As variáveis estão definidas no \`docker-compose.yml\`. Para produção, substitua os valores ou use um arquivo \`.env\`:

\`\`\`bash
docker compose --env-file .env up --build
\`\`\`

---

## Acessar o banco pelo terminal

\`\`\`bash
docker compose exec db mysql -u root -p
\`\`\`
`;

    writeFile(docsPath, 'deploy-docker.md', content);
}

// ==============================
// CONTAINER EM VPS
// ==============================

function generateContainerDoc(docsPath: string, framework: string) {
    const port = getPort(framework);
    const runtime = getRuntime(framework);

    const content = `# Subindo o container em uma VPS

> Runtime: ${runtime} | Porta: ${port}

Este guia cobre como publicar sua imagem Docker e rodar em qualquer VPS (DigitalOcean, EC2, Linode, etc).

---

## 1. Build da imagem local

\`\`\`bash
docker build -t seu-usuario/seu-app:latest .
\`\`\`

---

## 2. Publicar no Docker Hub

\`\`\`bash
# Login
docker login

# Push
docker push seu-usuario/seu-app:latest
\`\`\`

Ou usar o **GitHub Container Registry**:

\`\`\`bash
# Login
echo $GITHUB_TOKEN | docker login ghcr.io -u seu-usuario --password-stdin

# Tag
docker tag seu-app ghcr.io/seu-usuario/seu-app:latest

# Push
docker push ghcr.io/seu-usuario/seu-app:latest
\`\`\`

---

## 3. Configurar a VPS

### Instalar Docker na VPS (Ubuntu)

\`\`\`bash
sudo apt update
sudo apt install -y docker.io docker-compose
sudo systemctl enable docker
sudo systemctl start docker
\`\`\`

### Clonar o projeto ou copiar o docker-compose.yml

\`\`\`bash
scp docker-compose.yml usuario@ip-da-vps:/home/usuario/app/
\`\`\`

---

## 4. Rodar na VPS

\`\`\`bash
ssh usuario@ip-da-vps
cd /home/usuario/app

docker compose up -d
\`\`\`

---

## 5. Nginx como proxy reverso

Instale o Nginx na VPS:

\`\`\`bash
sudo apt install -y nginx
\`\`\`

Crie o arquivo de configuração:

\`\`\`bash
sudo nano /etc/nginx/sites-available/meu-app
\`\`\`

Conteúdo:

\`\`\`nginx
server {
    listen 80;
    server_name seu-dominio.com;

    location / {
        proxy_pass http://localhost:${port};
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
\`\`\`

Ative:

\`\`\`bash
sudo ln -s /etc/nginx/sites-available/meu-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
\`\`\`

---

## 6. SSL com Certbot (HTTPS gratuito)

\`\`\`bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d seu-dominio.com
\`\`\`

O Certbot configura o HTTPS automaticamente e renova o certificado a cada 90 dias.

---

## 7. Atualizar o app

\`\`\`bash
docker pull seu-usuario/seu-app:latest
docker compose down
docker compose up -d
\`\`\`
`;

    writeFile(docsPath, 'deploy-container.md', content);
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

### VPS (manual)
Crie um arquivo \`.env\` na VPS e passe pro compose:

\`\`\`bash
nano .env
# adicione as variáveis no formato CHAVE=VALOR

docker compose --env-file .env up -d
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