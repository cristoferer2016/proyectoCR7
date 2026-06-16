-- ==========================================
-- USUARIOS
-- Contraseña para todos: 12345
-- ==========================================

INSERT INTO user_entity
(id, username, email, password, fullname, role)
VALUES
    (
        1,
        'pepe',
        'pepe@openwebinars.net',
        '{bcrypt}$2a$10$XJsGU.EMZS3qCfKwwEn29O31hxM8A5yo6.be45vzgqRaWtUgMMaSO',
        'Pepe Usuario',
        'USER'
    );

INSERT INTO user_entity
(id, username, email, password, fullname, role)
VALUES
    (
        2,
        'admin',
        'admin@todo.com',
        '{bcrypt}$2a$10$XJsGU.EMZS3qCfKwwEn29O31hxM8A5yo6.be45vzgqRaWtUgMMaSO',
        'Administrador Sistema',
        'ADMIN'
    );

INSERT INTO user_entity
(id, username, email, password, fullname, role)
VALUES
    (
        3,
        'gestor',
        'gestor@todo.com',
        '{bcrypt}$2a$10$XJsGU.EMZS3qCfKwwEn29O31hxM8A5yo6.be45vzgqRaWtUgMMaSO',
        'Gestor Aplicacion',
        'GESTOR'
    );

-- ==========================================
-- TAREAS
-- ==========================================

INSERT INTO task
(
    id,
    title,
    description,
    completed,
    priority,
    status,
    created_at,
    deadline,
    author_id
)
VALUES
    (
        1,
        'Comprar alimentos',
        'Hacer la compra semanal',
        false,
        'MEDIUM',
        'PENDING',
        CURRENT_TIMESTAMP,
        TIMESTAMPADD(DAY, 7, CURRENT_TIMESTAMP),
        1
    );

INSERT INTO task
(
    id,
    title,
    description,
    completed,
    priority,
    status,
    created_at,
    deadline,
    author_id
)
VALUES
    (
        2,
        'Pagar facturas',
        'Pagar luz y agua',
        false,
        'HIGH',
        'PENDING',
        CURRENT_TIMESTAMP,
        TIMESTAMPADD(DAY, 2, CURRENT_TIMESTAMP),
        1
    );

INSERT INTO task
(
    id,
    title,
    description,
    completed,
    priority,
    status,
    created_at,
    deadline,
    author_id
)
VALUES
    (
        3,
        'Estudiar Spring Boot',
        'Preparar el proyecto final',
        false,
        'HIGH',
        'IN_PROGRESS',
        CURRENT_TIMESTAMP,
        TIMESTAMPADD(DAY, 10, CURRENT_TIMESTAMP),
        2
    );
