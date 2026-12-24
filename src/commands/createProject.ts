// commands/createProject.ts
import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { generateCSharpProject, generatePhpProject, generateTypeScriptProject, generateNodeProject, generateSparkProject, generateSpringProject } from '../templates';
import { generateStructure } from '../templates/TemplateStrure';
import { generateBaseFiles } from '../templates/TemplateFiles';
import { generateUniversalMVC } from '../templates/TemplateUniversal';
import { generateDeployFiles } from '../templates/TemplateDeploy';
import { hospital, Loja, Rh, Escola, Biblioteca, Restaurante, Hotel, Academia, Oficina } from '../templates/TemplatesSistema';
import { generateDocs } from '../templates';
import { generateORM, Driver } from '../templates/TemplateDriver';
import { ormsPorFramework } from '../templates/TemplateORM';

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

    // 4. Database (optional, ORM só em TS/JS)
    const database = await vscode.window.showQuickPick([
        { label: 'MySQL', value: 'mysql' },
        { label: 'PostgreSQL', value: 'postgres' },
        { label: 'SQLite', value: 'sqlite' },
        { label: 'MariaDB', value: 'mariadb' },
        { label: 'Oracle', value: 'oracle' },
        { label: 'SQL Server', value: 'mssql' },
        { label: 'None', value: 'none' }
    ], { placeHolder: 'Database' });

    // ORM: só aparece se escolheu um banco e a linguagem tem gerador pronto
    const ormsProntos = ['typeorm']; // adicione aqui quando criar outro gerador
    const orms = ormsPorFramework(framework.value).filter(o => ormsProntos.includes(o));
    let orm: string | undefined;
    if (database && database.value !== 'none' && orms.length > 0) {
        orm = await vscode.window.showQuickPick([...orms, 'None'], { placeHolder: 'ORM' });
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
        { label: 'Repair Shop', value: 'repairShop' }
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
            gym: Academia, repairShop: Oficina
        };
        if (template) {
            templates[template.value]?.(fw, projectPath);
        }

        // ORM: depois dos arquivos do framework, porque edita package.json e server
        if ((fw === 'typescript' || fw === 'javascript') && database && orm === 'typeorm') {
            generateORM(projectPath, database.value as Driver, fw);
        }

        if (deploy && deploy.value !== 'none') {
            progress.report({ increment: 80, message: 'Generating deploy files...' });
            generateDeployFiles(projectPath, fw, deploy.value);
        }

        if (docs === 'Yes') {
            progress.report({ increment: 90, message: 'Generating documentation...' });
            generateDocs(projectPath, fw);
        }

        // .env vazio: o usuário preenche. Os templates já criam um, então aqui decide o final
        const envPath = path.join(projectPath, '.env');
        if (env === 'Yes') {
            fs.writeFileSync(envPath, '');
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