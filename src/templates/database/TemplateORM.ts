// templates/database/TemplateORM.ts
import { Driver, ORM, suportaDriver } from './TemplateDriver';
import { ORMPHP, suportaDriverPHP } from './orm/php';

// só entra no menu o que tem gerador pronto (Java Spring já vem com Hibernate)
export function ormsPorFramework(framework: string, driver: Driver): string[] {
    switch (framework) {
        case 'typescript':
        case 'javascript':
            return (['typeorm', 'prisma', 'sequelize', 'mikro-orm', 'drizzle'] as ORM[])
                .filter(o => suportaDriver(o, driver));
        case 'php':
            return (['eloquent', 'doctrine'] as ORMPHP[]).filter(o => suportaDriverPHP(o, driver));
        case 'csharp':
            return ['entity-framework', 'dapper'];
        default:
            return [];
    }
}