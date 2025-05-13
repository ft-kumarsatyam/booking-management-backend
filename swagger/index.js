import dotenv from "dotenv";
dotenv.config();
import fs from 'fs';
import path from 'path';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { fileURLToPath, pathToFileURL } from 'url';
// Resolve __dirname in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerConfig = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Your API Documentation',
            version: '1.0.0',
            description: 'API documentation',
        },
        servers: [
            {
                url: process.env.APP_URL + "/api/auth" || 'http://localhost:1111',
                description: 'API Server',
            },
        ],
        components: {
            securitySchemes: {
                QueryAuth: {
                    type: 'apiKey',
                    name: 'auth',
                    in: 'query',
                    description: 'Token for authentication passed as a query parameter.'
                },
                DirectTokenAuth: {
                    type: 'apiKey',
                    name: 'Authorization',
                    in: 'header',
                    description: 'Dirt token in Authorization header without Bearer prefix'
                }
            },
        },
    },
    apis: [],
};

const filterDocs = (docs, enabledDocs) => {
    return Object.entries(docs).reduce((acc, [routePath, methods]) => {
        const filteredMethods = Object.entries(methods).reduce((methodAcc, [method, config]) => {
            if (true /* add status checks here if needed */) {
                methodAcc[method] = config;
            }
            return methodAcc;
        }, {});

        if (Object.keys(filteredMethods).length > 0) {
            acc[routePath] = filteredMethods;
        }
        return acc;
    }, {});
};

const getSwaggerDocs = async () => {
    const env = process.env.NODE_ENV || 'development';

    const docsConfig = {
        development: {
            working: true,
            notworking: true
        },
        production: {
            working: true,
            notworking: false
        }
    };
    const enabledDocs = docsConfig[env];
    const paths = {};
    const swaggerPathDir = path.join(__dirname, 'paths');
    const files = fs.readdirSync(swaggerPathDir);

    for (const file of files) {
        if (file.endsWith('.swagger.js')) {
            const modulePath = pathToFileURL(path.join(swaggerPathDir, file));
            const module = await import(modulePath.href);
            const docs = module.default || module;
            const filtered = filterDocs(docs, enabledDocs);
            Object.assign(paths, filtered);
        }
    }

    return {
        ...swaggerConfig,
        definition: {
            ...swaggerConfig.definition,
            paths
        }
    };
};

export const setupSwagger = async (app) => {
    if (process.env.NODE_ENV !== 'production') {
        const swaggerSpec = swaggerJsdoc(await getSwaggerDocs());
        app.use('/api-docs', swaggerUi.serve);
        app.get('/api-docs', swaggerUi.setup(swaggerSpec, {
            swaggerOptions: { persistAuthorization: true }
        }));
    }
};