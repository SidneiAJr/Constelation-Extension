import * as fs from 'fs';
import * as path from 'path';

// Para criar um template novo, basta listar as entidades e exportar uma função no final.
const SISTEMAS = {
    hospital: ['Paciente', 'Medico', 'Consulta'],
    loja: ['Cliente', 'Produto', 'Venda', 'Estoque', 'Fornecedor'],
    rh: ['Funcionario', 'Cargo', 'Departamento', 'Ferias', 'FolhaPagamento'],
    escola: ['Aluno', 'Professor', 'Turma', 'Disciplina', 'Matricula', 'Nota'],
    biblioteca: ['Livro', 'Autor', 'Leitor', 'Emprestimo', 'Reserva'],
    restaurante: ['Cliente', 'Mesa', 'Prato', 'Pedido', 'Reserva'],
    hotel: ['Hospede', 'Quarto', 'Reserva', 'Pagamento', 'Funcionario'],
    academia: ['Aluno', 'Instrutor', 'Plano', 'Treino', 'Mensalidade'],
    oficina: ['Cliente', 'Veiculo', 'Mecanico', 'Peca', 'OrdemServico'],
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