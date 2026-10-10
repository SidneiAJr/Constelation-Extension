// templates/TemplateJS.ts
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

function getLatestVersion(pkg: string): string {
    try {
        const version = execSync(`npm view ${pkg} version`, { encoding: 'utf-8' }).trim();
        return `^${version}`;
    } catch {
        return 'latest';
    }
}

export async function generateNodeProject(projectPath: string, projectName: string) {

    const dependencies = [
        'express', 'mysql2', 'bcrypt', 'jsonwebtoken',
        'cors', 'dotenv', 'axios', 'zod'
    ];

    const resolveDeps = (pkgs: string[]) =>
        Object.fromEntries(pkgs.map(pkg => [pkg, getLatestVersion(pkg)]));

    // package.json
    const packageJson = {
        name: projectName,
        version: "1.0.0",
        description: "Backend criado com Constellation CLI",
        main: "server.js",
        scripts: {
            "start": "node server.js",
            "dev": "node --watch server.js"
        },
        dependencies: resolveDeps(dependencies)
    };
    fs.writeFileSync(path.join(projectPath, 'package.json'), JSON.stringify(packageJson, null, 2));

    // server.js
    const serverJs = `const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({ message: 'API rodando!' });
});

app.listen(PORT, () => {
    console.log(\`🚀 Servidor na porta \${PORT}\`);
});`;
    fs.writeFileSync(path.join(projectPath, 'server.js'), serverJs);

    // .env
    const env = `PORT=
DB_HOST=
DB_USER=
DB_PASSWORD=
DB_NAME=
JWT_SECRET=`;
    fs.writeFileSync(path.join(projectPath, '.env'), env);
    fs.writeFileSync(path.join(projectPath, '.env.example'), env);

    // .gitignore
    const gitignore = `node_modules/
.env
*.log`;
    fs.writeFileSync(path.join(projectPath, '.gitignore'), gitignore);

    // Dockerfile
    const dockerfile = `FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]`;
    fs.writeFileSync(path.join(projectPath, 'Dockerfile'), dockerfile);

    // README.md
    const readme = `# ${projectName}

## Backend Node.js

### Dependências
\`\`\`bash
npm install
\`\`\`

### Rodar
\`\`\`bash
npm run dev
\`\`\`

### Stack inclusa
- Express — HTTP server
- MySQL2 — driver MySQL
- JWT + Bcrypt — auth
- Axios — requisições HTTP
- Zod — validação

### Docker
\`\`\`bash
docker build -t ${projectName} .
docker run -p 3000:3000 ${projectName}
\`\`\`

---
Gerado com Constellation CLI
`;
    fs.writeFileSync(path.join(projectPath, 'README.md'), readme);
}