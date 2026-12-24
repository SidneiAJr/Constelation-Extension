// commands/createProject.ts
import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { generateCSharpProject, generatePhpProject, generateTypeScriptProject, generateNodeProject, generateSparkProject, generateSpringProject, generateDocs } from '../templates';
import { generateStructure } from '../templates/core/TemplateStrure';
import { generateBaseFiles } from '../templates/core/TemplateFiles';
import { generateUniversalMVC } from '../templates/core/TemplateUniversal';
import { generateDeployFiles } from '../templates/extras/TemplateDeploy';
import { hospital, Loja, Rh, Escola, Biblioteca, Restaurante, Hotel, Academia, Oficina, Clinica, PetShop, Ecommerce, Financeiro, Imobiliaria, Transporte, Eventos, HelpDesk, Crm, Condominio } from '../templates/domains/TemplatesSistema';
import { generateORM, Driver, ORM } from '../templates/database/TemplateDriver';
import { generateORMPHP, ORMPHP } from '../templates/database/orm/php';
import { generateORMCSharp, ORMCSharp } from '../templates/database/orm/csharp';
import { ormsPorFramework } from '../templates/database/TemplateORM';

export async function createProject() {
    // 1. Project name
    const projectName = await vscode.window.showInputBox({ 
        prompt: 'Insert project name',
        placeHolder: 'my-backend',
        validateInput: (value) => {
            if (!value) return 'Name is required';
            if (!/^[a-z0-9-_]+$/.test(value)) return 'Use lowercase letters, numbers, - or _';
            return null;
        }
    });
    if (!projectName) return;

    // 2. Framework
    const framework = await vscode.window.showQuickPick([
        { label: 'TypeScript (Node.js)', value: 'typescript' },
        { label: 'JavaScript (Node.js)', value: 'javascript' },
        { label: 'Java (Spark Framework)', value: 'java' },
        { label: 'Java (Spring Boot)', value: 'javaspring' },
        { label: 'PHP (Slim Framework)', value: 'php' },
        { label: 'C# (ASP.NET Core)', value: 'csharp' }
    ], { placeHolder: 'Choose the framework' });
    if (!framework) return;

    // 3. Architecture
    const architecture = await vscode.window.showQuickPick([
        { label: 'MVC (default)', value: 'mvc', picked: true },
        { label: 'DDD', value: 'ddd' },
        { label: 'Clean Architecture', value: 'clean' },
        { label: 'Hexagonal', value: 'hexagonal' }
    ], { placeHolder: 'Architecture' });

    // 4. Database e ORM (Java já vem configurado pelo template)
    let database: Driver | undefined;
    let orm: string | undefined;
    if (!['java', 'javaspring'].includes(framework.value)) {
        const escolha = await vscode.window.showQuickPick([
            { label: 'MySQL', value: 'mysql' },
            { label: 'PostgreSQL', value: 'postgres' },
            { label: 'SQLite', value: 'sqlite' },
            { label: 'MariaDB', value: 'mariadb' },
            { label: 'Oracle', value: 'oracle' },
            { label: 'SQL Server', value: 'mssql' },
            { label: 'None', value: 'none' }
        ], { placeHolder: 'Database' });

        if (escolha && escolha.value !== 'none') {
            database = escolha.value as Driver;
            orm = await vscode.window.showQuickPick(
                [...ormsPorFramework(framework.value, database), 'None'], { placeHolder: 'ORM' });
        }
    }

    // 5. Template (optional)
    const template = await vscode.window.showQuickPick([
        { label: 'None', value: 'none' },
        { label: 'Hospital', value: 'hospital' },
        { label: 'Store', value: 'store' },
        { label: 'HR', value: 'hr' },
        { label: 'School', value: 'school' },
        { label: 'Library', value: 'library' },
        { label: 'Restaurant', value: 'restaurant' },
        { label: 'Hotel', value: 'hotel' },
        { label: 'Gym', value: 'gym' },
        { label: 'Repair Shop', value: 'repairShop' },
        { label: 'Clinic', value: 'clinica' },
        { label: 'Pet Shop', value: 'petshop' },
        { label: 'E-commerce', value: 'ecommerce' },
        { label: 'Finance', value: 'financeiro' },
        { label: 'Real Estate', value: 'imobiliaria' },
        { label: 'Transport', value: 'transporte' },
        { label: 'Events', value: 'eventos' },
        { label: 'Help Desk', value: 'helpdesk' },
        { label: 'CRM', value: 'crm' },
        { label: 'Condominium', value: 'condominio' }
    ], { placeHolder: 'System template' });


    // 6. Deploy (optional)
    const deploy = await vscode.window.showQuickPick([
        { label: 'None', value: 'none' },
        { label: 'Railway', value: 'railway' },
        { label: 'Render', value: 'render' },
        { label: 'Fly.io', value: 'flyio' },
        { label: 'Heroku', value: 'heroku' },
        { label: 'Docker Compose', value: 'compose' },
        { label: 'AWS (Elastic Beanstalk)', value: 'aws' },
        { label: 'All', value: 'all' }
    ], { placeHolder: 'Deploy platform' });

    // 7. Documentation (optional)
    const docs = await vscode.window.showQuickPick(
        ['No', 'Yes'],
        { placeHolder: 'Generate deploy documentation?' }
    );

    const env = await vscode.window.showQuickPick(
        ['No', 'Yes'],
        { placeHolder: 'Generate .env?' }
    );

    // 8. Project location
    let workspacePath = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (!workspacePath) {
        const selected = await vscode.window.showOpenDialog({ 
            canSelectFolders: true,
            title: 'Where should the project be created?'
        });
        if (!selected) return;
        workspacePath = selected[0].fsPath;
    }

    const projectPath = path.join(workspacePath, projectName);

    // 9. Check if it already exists
    if (fs.existsSync(projectPath)) {
        const overwrite = await vscode.window.showWarningMessage(
            `Folder ${projectName} already exists. Overwrite?`,
            'Yes', 'No'
        );
        if (overwrite !== 'Yes') return;
        fs.rmSync(projectPath, { recursive: true, force: true });
    }

    // 10. Create project
    fs.mkdirSync(projectPath, { recursive: true });

    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: `🚀 Creating ${projectName}...`,
        cancellable: false
    }, async (progress) => {
        progress.report({ increment: 0, message: 'Creating folder structure...' });
        const archValue = architecture?.value || 'mvc';
        generateStructure(archValue, projectPath, framework.value);

        progress.report({ increment: 20, message: 'Creating base files...' });
        generateBaseFiles(projectPath, framework.value);

        progress.report({ increment: 40, message: 'Generating universal MVC...' });
        generateUniversalMVC(projectPath, framework.value);

        progress.report({ increment: 60, message: 'Generating framework files...' });
        const fw = framework.value;


        if (fw === 'javascript') {
            await generateNodeProject(projectPath, projectName);
        } else if (fw === 'typescript') {
            await generateTypeScriptProject(projectPath, projectName);
        } else if (fw === 'java') {
            await generateSparkProject(projectPath, projectName);
        } else if (fw === 'php') {
            await generatePhpProject(projectPath, projectName);
        } else if (fw === 'csharp') {
            await generateCSharpProject(projectPath, projectName);
        } else if (fw === 'javaspring') {
            await generateSpringProject(projectPath, projectName);
        }

        const templates: Record<string, (tipo: string, projectPath: string) => void> = {
            hospital, store: Loja, hr: Rh, school: Escola,
            library: Biblioteca, restaurant: Restaurante, hotel: Hotel,
            gym: Academia, repairShop: Oficina,
            clinica: Clinica, petshop: PetShop, ecommerce: Ecommerce, financeiro: Financeiro, imobiliaria: Imobiliaria, transporte: Transporte, eventos: Eventos, helpdesk: HelpDesk, crm: Crm, condominio: Condominio
        };
        if (template) {
            templates[template.value]?.(fw, projectPath);
        }

        // ORM: depois dos arquivos do framework, porque edita os arquivos gerados
        if (database && orm && orm !== 'None') {
            if (fw === 'typescript' || fw === 'javascript') {
                generateORM(projectPath, database, fw, orm as ORM);
            } else if (fw === 'php') {
                generateORMPHP(projectPath, database, orm as ORMPHP);
            } else if (fw === 'csharp') {
                generateORMCSharp(projectPath, projectName, database, orm as ORMCSharp);
            }
        }

        if (deploy && deploy.value !== 'none') {
            progress.report({ increment: 80, message: 'Generating deploy files...' });
            generateDeployFiles(projectPath, fw, deploy.value);
        }

        if (docs === 'Yes') {
            progress.report({ increment: 90, message: 'Generating documentation...' });
            generateDocs(projectPath, fw);
        }

        // .env: cópia do .env.example, pra manter os nomes das variáveis
        const envPath = path.join(projectPath, '.env');
        if (env === 'Yes') {
            const exemplo = path.join(projectPath, '.env.example');
            fs.writeFileSync(envPath, fs.existsSync(exemplo) ? fs.readFileSync(exemplo) : '');
        } else {
            fs.rmSync(envPath, { force: true });
        }

        progress.report({ increment: 100, message: 'Done!' });
    });

    // 11. Open project
    const open = await vscode.window.showInformationMessage(
        `✅ ${projectName} created successfully!`,
        '📂 Open project'
    );

    if (open === '📂 Open project') {
        vscode.commands.executeCommand('vscode.openFolder', vscode.Uri.file(projectPath));
    }
}