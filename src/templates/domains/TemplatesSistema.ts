import * as fs from 'fs';
import * as path from 'path';

// Para criar um template novo, basta listar as entidades e exportar uma função no final.
const SISTEMAS = {
    hospital: ['Patient', 'Doctor', 'Appointment', 'Nurse', 'MedicalRecord', 'Prescription', 'Exam', 'Room'],
    loja: ['Customer', 'Product', 'Category', 'Sale', 'SaleItem', 'Stock', 'Supplier', 'Payment'],
    rh: ['Employee', 'Position', 'Department', 'Vacation', 'Payroll', 'Benefit', 'Attendance', 'Candidate'],
    escola: ['Student', 'Teacher', 'SchoolClass', 'Subject', 'Enrollment', 'Grade', 'Attendance', 'Guardian'],
    biblioteca: ['Book', 'Author', 'Publisher', 'Category', 'Reader', 'Loan', 'Reservation', 'Fine'],
    restaurante: ['Customer', 'DiningTable', 'Dish', 'Ingredient', 'Order', 'OrderItem', 'Waiter', 'Reservation'],
    hotel: ['Guest', 'Room', 'RoomType', 'Reservation', 'CheckIn', 'Payment', 'Employee', 'ExtraService'],
    academia: ['Student', 'Instructor', 'Plan', 'Workout', 'Exercise', 'PhysicalAssessment', 'MembershipFee'],
    oficina: ['Customer', 'Vehicle', 'Mechanic', 'Part', 'ServiceOrder', 'Quote', 'Payment'],
    // novos
    clinica: ['Patient', 'Professional', 'Appointment', 'Treatment', 'HealthPlan'],
    petshop: ['Owner', 'Pet', 'Veterinarian', 'Appointment', 'Vaccine', 'Product', 'Sale'],
    ecommerce: ['Customer', 'Address', 'Product', 'Category', 'Cart', 'Order', 'Payment', 'Shipment', 'Review'],
    financeiro: ['Account', 'Transaction', 'Category', 'Invoice', 'Budget', 'CostCenter'],
    imobiliaria: ['Property', 'Owner', 'Tenant', 'Broker', 'Visit', 'Contract', 'Rent'],
    transporte: ['Driver', 'Vehicle', 'Route', 'Cargo', 'Delivery', 'Maintenance'],
    eventos: ['Event', 'Organizer', 'Participant', 'Ticket', 'Venue', 'Sponsor'],
    helpdesk: ['User', 'Ticket', 'Technician', 'Category', 'Comment', 'Equipment'],
    crm: ['Lead', 'Customer', 'Contact', 'Opportunity', 'Activity', 'Proposal'],
    condominio: ['Resident', 'Unit', 'CommonArea', 'Booking', 'Fee', 'Visitor'],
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
export const Clinica = (tipo: string, projectPath: string) => gerar(SISTEMAS.clinica, tipo, projectPath);
export const PetShop = (tipo: string, projectPath: string) => gerar(SISTEMAS.petshop, tipo, projectPath);
export const Ecommerce = (tipo: string, projectPath: string) => gerar(SISTEMAS.ecommerce, tipo, projectPath);
export const Financeiro = (tipo: string, projectPath: string) => gerar(SISTEMAS.financeiro, tipo, projectPath);
export const Imobiliaria = (tipo: string, projectPath: string) => gerar(SISTEMAS.imobiliaria, tipo, projectPath);
export const Transporte = (tipo: string, projectPath: string) => gerar(SISTEMAS.transporte, tipo, projectPath);
export const Eventos = (tipo: string, projectPath: string) => gerar(SISTEMAS.eventos, tipo, projectPath);
export const HelpDesk = (tipo: string, projectPath: string) => gerar(SISTEMAS.helpdesk, tipo, projectPath);
export const Crm = (tipo: string, projectPath: string) => gerar(SISTEMAS.crm, tipo, projectPath);
export const Condominio = (tipo: string, projectPath: string) => gerar(SISTEMAS.condominio, tipo, projectPath);