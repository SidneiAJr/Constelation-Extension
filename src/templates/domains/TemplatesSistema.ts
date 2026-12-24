import * as fs from 'fs';
import * as path from 'path';

// Para criar um template novo, basta listar as entidades e exportar uma função no final.
const SISTEMAS = {
    hospital: ['Patient', 'Doctor', 'Appointment'],
    loja: ['Customer', 'Product', 'Sale', 'Stock', 'Supplier'],
    rh: ['Employee', 'Position', 'Department', 'Vacation', 'Payroll'],
    escola: ['Student', 'Teacher', 'SchoolClass', 'Subject', 'Enrollment', 'Grade'],
    biblioteca: ['Book', 'Author', 'Reader', 'Loan', 'Reservation'],
    restaurante: ['Customer', 'DiningTable', 'Dish', 'Order', 'Reservation'],
    hotel: ['Guest', 'Room', 'Reservation', 'Payment', 'Employee'],
    academia: ['Student', 'Instructor', 'Plan', 'Workout', 'MembershipFee'],
    oficina: ['Customer', 'Vehicle', 'Mechanic', 'Part', 'ServiceOrder'],
};

// [pasta, sufixo da classe]
const CAMADAS: [string, string][] = [
    ['models', ''],
    ['repositories', 'Repository'],
    ['services', 'Service'],
    ['controllers', 'Controller'],
    ['schemas', 'Schema'],
];

function escrever(arquivo: string, conteudo: string) {
    fs.mkdirSync(path.dirname(arquivo), { recursive: true });
    if (!fs.existsSync(arquivo)) fs.writeFileSync(arquivo, conteudo);
}

function gerar(entidades: string[], tipo: string, projectPath: string) {
    const em = (...partes: string[]) => path.join(projectPath, ...partes);

    for (const entidade of entidades) {
        for (const [pasta, sufixo] of CAMADAS) {
            const classe = entidade + sufixo;
            const Pasta = pasta[0].toUpperCase() + pasta.slice(1);

            switch (tipo) {
                case 'typescript':
                    escrever(em('src', pasta, `${classe}.ts`), `export class ${classe} {}\n`);
                    break;
                case 'javascript':
                    escrever(em('src', pasta, `${classe}.js`), `class ${classe} {}\n\nmodule.exports = ${classe};\n`);
                    break;
                case 'java':
                case 'javaspring':
                    escrever(em('src/main/java/com/example', pasta, `${classe}.java`),
                        `package com.example.${pasta};\n\npublic class ${classe} {\n}\n`);
                    break;
                case 'php':
                    escrever(em('app', Pasta, `${classe}.php`),
                        `<?php\n\nnamespace App\\${Pasta};\n\nclass ${classe}\n{\n}\n`);
                    break;
                case 'csharp':
                    escrever(em(Pasta, `${classe}.cs`),
                        `namespace App.${Pasta};\n\npublic class ${classe}\n{\n}\n`);
                    break;
            }
        }

        // rotas e tipos separados só fazem sentido no Node
        if (tipo === 'typescript' || tipo === 'javascript') {
            const ext = tipo === 'typescript' ? 'ts' : 'js';
            const rota = entidade[0].toLowerCase() + entidade.slice(1) + 'Routes';
            escrever(em('src/routes', `${rota}.${ext}`),
                ext === 'ts' ? `export const ${rota} = {};\n` : `const ${rota} = {};\n\nmodule.exports = ${rota};\n`);
            escrever(em('src/types', `${entidade}.${ext}`),
                ext === 'ts' ? `export interface ${entidade} {}\n` : `/** @typedef {Object} ${entidade} */\n\nmodule.exports = {};\n`);
        }
    }
}

export const hospital = (tipo: string, projectPath: string) => gerar(SISTEMAS.hospital, tipo, projectPath);
export const Loja = (tipo: string, projectPath: string) => gerar(SISTEMAS.loja, tipo, projectPath);
export const Rh = (tipo: string, projectPath: string) => gerar(SISTEMAS.rh, tipo, projectPath);
export const Escola = (tipo: string, projectPath: string) => gerar(SISTEMAS.escola, tipo, projectPath);
export const Biblioteca = (tipo: string, projectPath: string) => gerar(SISTEMAS.biblioteca, tipo, projectPath);
export const Restaurante = (tipo: string, projectPath: string) => gerar(SISTEMAS.restaurante, tipo, projectPath);
export const Hotel = (tipo: string, projectPath: string) => gerar(SISTEMAS.hotel, tipo, projectPath);
export const Academia = (tipo: string, projectPath: string) => gerar(SISTEMAS.academia, tipo, projectPath);
export const Oficina = (tipo: string, projectPath: string) => gerar(SISTEMAS.oficina, tipo, projectPath);