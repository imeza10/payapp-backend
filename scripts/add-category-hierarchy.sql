-- Script para agregar subcategorías mediante jerarquía en la tabla categories
-- Permite crear categorías principales y subcategorías en la misma tabla

ALTER TABLE categories 
ADD COLUMN parent_category_id INT NULL COMMENT 'ID de la categoría padre (NULL = categoría principal)';

-- Agregar foreign key para la auto-referencia
ALTER TABLE categories 
ADD CONSTRAINT fk_categories_parent 
FOREIGN KEY (parent_category_id) 
REFERENCES categories(id) 
ON DELETE SET NULL;

-- Crear índice para mejorar búsquedas por categoría padre
CREATE INDEX idx_categories_parent ON categories(parent_category_id);

-- Ejemplos de inserción:
-- Categorías principales (parent_category_id = NULL)
-- INSERT INTO categories (name, parent_category_id, is_active) VALUES ('Comida', NULL, 1);
-- INSERT INTO categories (name, parent_category_id, is_active) VALUES ('Hogar', NULL, 1);
-- INSERT INTO categories (name, parent_category_id, is_active) VALUES ('Ferretería', NULL, 1);

-- Subcategorías (parent_category_id = ID de categoría principal)
-- INSERT INTO categories (name, parent_category_id, is_active) VALUES ('Pizzas', 1, 1);
-- INSERT INTO categories (name, parent_category_id, is_active) VALUES ('Hamburguesas', 1, 1);
-- INSERT INTO categories (name, parent_category_id, is_active) VALUES ('Sushi', 1, 1);
-- INSERT INTO categories (name, parent_category_id, is_active) VALUES ('Muebles', 2, 1);
-- INSERT INTO categories (name, parent_category_id, is_active) VALUES ('Herramientas', 3, 1);
