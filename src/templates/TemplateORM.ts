// templates/TemplateORM.ts
export function ormsPorFramework(framework: string): string[] {
    switch (framework) {
        case 'typescript': return ['typeorm', 'prisma', 'sequelize', 'mikro-orm', 'drizzle'];
        case 'javascript': return ['typeorm', 'prisma', 'sequelize', 'mikro-orm', 'drizzle', 'objection'];
        case 'java':       return ['hibernate', 'eclipselink', 'mybatis', 'jooq'];
        case 'javaspring': return ['spring-data-jpa', 'hibernate', 'mybatis', 'jooq'];
        case 'php':        return ['eloquent', 'doctrine', 'cycle', 'propel'];
        case 'csharp':     return ['entity-framework', 'nhibernate', 'dapper'];
        default:           return [];
    }
}