import swaggerJSDoc from "swagger-jsdoc";

const options: swaggerJSDoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "API Riwi - Gestion de Clanes",
            version: "1.0.0",
            description: "API desarrollada con Express, TypeScript, Sequelize y PostgreSQL. Autenticacion con JWT. Para usar los endpoints protegidos: ejecuta POST /api/login, copia el token y pegalo en el boton Authorize (solo el token, sin escribir Bearer)."
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description:
                        ''
                }
            },
            schemas: {
                Login: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                        email: {
                            type: "string",
                            example: "admin@riwi.co"
                        },
                        password: {
                            type: "string",
                            example: "Admin123*"
                        }
                    }
                },
                User: {
                    type: "object",
                    required: [
                        "first_name",
                        "last_name",
                        "email",
                        "password",
                        "phone",
                        "birth_date",
                        "role_id",
                        "type_identification_id",
                        "identification_number",
                        "city_id",
                        "address"
                    ],
                    properties: {
                        first_name: {
                            type: "string",
                            example: "Ana"
                        },
                        last_name: {
                            type: "string",
                            example: "Gomez"
                        },
                        email: {
                            type: "string",
                            example: "ana.gomez@riwi.co"
                        },
                        password: {
                            type: "string",
                            example: "Riwi2026*"
                        },
                        phone: {
                            type: "string",
                            example: "3001234567"
                        },
                        birth_date: {
                            type: "string",
                            format: "date",
                            example: "1995-04-12"
                        },
                        role_id: {
                            type: "string",
                            example: "a3f2b1c4-1111-4111-8111-111111111111"
                        },
                        type_identification_id: {
                            type: "string",
                            example: "a3f2b1c4-2222-4222-8222-222222222222"
                        },
                        identification_number: {
                            type: "string",
                            example: "1023456789"
                        },
                        city_id: {
                            type: "string",
                            example: "a3f2b1c4-3333-4333-8333-333333333333"
                        },
                        address: {
                            type: "string",
                            example: "calle 16 # 55-129"
                        }
                    }
                },
                Clan: {
                    type: "object",
                    required: ["name", "type_route_id", "tl_id", "room_id", "schedule_id"],
                    properties: {
                        name: {
                            type: "string",
                            example: "alpha"
                        },
                        type_route_id: {
                            type: "string",
                            example: "a3f2b1c4-4444-4444-8444-444444444444"
                        },
                        tl_id: {
                            type: "string",
                            example: "a3f2b1c4-5555-4555-8555-555555555555"
                        },
                        room_id: {
                            type: "string",
                            example: "a3f2b1c4-6666-4666-8666-666666666666"
                        },
                        schedule_id: {
                            type: "string",
                            example: "a3f2b1c4-7777-4777-8777-777777777777"
                        }
                    }
                },
                CoderClan: {
                    type: "object",
                    required: ["clan_id", "coder_id"],
                    properties: {
                        clan_id: {
                            type: "string",
                            example: "a3f2b1c4-8888-4888-8888-888888888888"
                        },
                        coder_id: {
                            type: "string",
                            example: "a3f2b1c4-9999-4999-8999-999999999999"
                        },
                        start_date: {
                            type: "string",
                            format: "date",
                            example: "2026-08-01"
                        }
                    }
                },
                CoderClanClose: {
                    type: "object",
                    properties: {
                        end_date: {
                            type: "string",
                            format: "date",
                            example: "2026-12-15"
                        }
                    }
                },
                Campus: {
                    type: "object",
                    required: ["name", "city_id", "address"],
                    properties: {
                        name: {
                            type: "string",
                            example: "riwi bogota"
                        },
                        city_id: {
                            type: "string",
                            example: "a3f2b1c4-3333-4333-8333-333333333333"
                        },
                        address: {
                            type: "string",
                            example: "carrera 7 # 32-10"
                        }
                    }
                }
            }
        }
    },
    apis: ["./src/routes/*.ts"]
}

export const swaggerSpec = swaggerJSDoc(options)
