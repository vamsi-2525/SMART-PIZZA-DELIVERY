-- ════════════════════════════════════════════════════════════
--  SmartPizza AI — PostgreSQL Database Initialization Script
-- ════════════════════════════════════════════════════════════

-- Categories
CREATE TABLE IF NOT EXISTS categories (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    image_url   TEXT
);

-- Users
CREATE TABLE IF NOT EXISTS users (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(100)        NOT NULL,
    email         VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255)        NOT NULL,
    phone         VARCHAR(15),
    role          VARCHAR(20)         NOT NULL CHECK (role IN ('CUSTOMER','DELIVERY','ADMIN')),
    address       TEXT,
    is_active     BOOLEAN             DEFAULT TRUE,
    created_at    TIMESTAMP           DEFAULT NOW(),
    updated_at    TIMESTAMP           DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Menu Items
CREATE TABLE IF NOT EXISTS menu_items (
    id           BIGSERIAL PRIMARY KEY,
    category_id  BIGINT REFERENCES categories(id),
    name         VARCHAR(200)   NOT NULL,
    description  TEXT,
    price        NUMERIC(10,2)  NOT NULL,
    image_url    TEXT,
    is_veg       BOOLEAN        DEFAULT TRUE,
    is_available BOOLEAN        DEFAULT TRUE,
    is_seasonal  BOOLEAN        DEFAULT FALSE,
    calories     INTEGER,
    created_at   TIMESTAMP      DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_menu_category  ON menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_available ON menu_items(is_available);

-- Coupons
CREATE TABLE IF NOT EXISTS coupons (
    id              BIGSERIAL PRIMARY KEY,
    code            VARCHAR(50) UNIQUE NOT NULL,
    discount_type   VARCHAR(20) NOT NULL CHECK (discount_type IN ('PERCENT','FLAT')),
    discount_value  NUMERIC(10,2) NOT NULL,
    min_order_value NUMERIC(10,2) DEFAULT 0,
    max_uses        INTEGER,
    uses_count      INTEGER DEFAULT 0,
    valid_from      TIMESTAMP,
    valid_until     TIMESTAMP,
    is_active       BOOLEAN DEFAULT TRUE
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
    id               BIGSERIAL PRIMARY KEY,
    user_id          BIGINT REFERENCES users(id),
    coupon_id        BIGINT REFERENCES coupons(id),
    subtotal         NUMERIC(10,2) NOT NULL,
    discount         NUMERIC(10,2) DEFAULT 0,
    tax              NUMERIC(10,2) NOT NULL,
    total            NUMERIC(10,2) NOT NULL,
    status           VARCHAR(30) NOT NULL
                     CHECK (status IN ('PENDING','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','DELIVERED','CANCELLED')),
    delivery_address TEXT NOT NULL,
    delivery_lat     DOUBLE PRECISION,
    delivery_lng     DOUBLE PRECISION,
    notes            TEXT,
    created_at       TIMESTAMP DEFAULT NOW(),
    updated_at       TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_orders_user    ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status  ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
    id           BIGSERIAL PRIMARY KEY,
    order_id     BIGINT REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id BIGINT REFERENCES menu_items(id),
    quantity     INTEGER       NOT NULL,
    unit_price   NUMERIC(10,2) NOT NULL,
    total_price  NUMERIC(10,2) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- Delivery Tracking
CREATE TABLE IF NOT EXISTS delivery_tracking (
    id              BIGSERIAL PRIMARY KEY,
    order_id        BIGINT REFERENCES orders(id),
    agent_id        BIGINT REFERENCES users(id),
    current_lat     DOUBLE PRECISION,
    current_lng     DOUBLE PRECISION,
    status          VARCHAR(30),
    eta_minutes     INTEGER,
    route_polyline  TEXT,
    assigned_at     TIMESTAMP,
    delivered_at    TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_delivery_order ON delivery_tracking(order_id);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
    id                  BIGSERIAL PRIMARY KEY,
    order_id            BIGINT REFERENCES orders(id),
    gateway             VARCHAR(20) CHECK (gateway IN ('RAZORPAY','STRIPE')),
    gateway_order_id    VARCHAR(255),
    gateway_payment_id  VARCHAR(255),
    gateway_signature   TEXT,
    amount              NUMERIC(10,2) NOT NULL,
    currency            VARCHAR(10)   DEFAULT 'INR',
    status              VARCHAR(20)   CHECK (status IN ('PENDING','SUCCESS','FAILED','REFUNDED')),
    invoice_url         TEXT,
    paid_at             TIMESTAMP,
    created_at          TIMESTAMP DEFAULT NOW()
);

-- AI Recommendation Logs
CREATE TABLE IF NOT EXISTS ai_recommendation_logs (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    prompt_context  TEXT,
    response_data   JSONB,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════
--  SEED DATA
-- ════════════════════════════════════════════════════════════

-- Categories
INSERT INTO categories (name, description) VALUES
  ('Classic Pizzas',   'Timeless traditional pizza flavors'),
  ('Spicy Specials',   'Bold and fiery options for spice lovers'),
  ('Veg Delights',     'Fresh vegetarian pizzas'),
  ('BBQ & Grilled',    'Smoky BBQ-inspired pizzas'),
  ('Seasonal',         'Limited-time seasonal specials')
ON CONFLICT DO NOTHING;



-- Menu Items
INSERT INTO menu_items (category_id, name, description, price, is_veg, calories, is_available) VALUES
  (1, 'Margherita Classic',    'Fresh mozzarella, tomato sauce, basil leaves on thin crust',         299,  TRUE,  620,  TRUE),
  (1, 'Pepperoni Supreme',     'Classic pepperoni with extra cheese on hand-tossed base',             399,  FALSE, 780,  TRUE),
  (2, 'Spicy Tandoori Paneer', 'Marinated paneer in tandoori masala with bell peppers',               349,  TRUE,  680,  TRUE),
  (2, 'Fiery Chicken BBQ',     'Spicy chicken chunks with jalapenos and sriracha drizzle',            449,  FALSE, 820,  TRUE),
  (3, 'Garden Veggie Burst',   'Mushrooms, olives, capsicum, onions with pesto sauce',                329,  TRUE,  590,  TRUE),
  (3, 'Four Cheese Dream',     'Mozzarella, cheddar, gouda, parmesan blend on garlic butter',        379,  TRUE,  740,  TRUE),
  (4, 'BBQ Smoky Chicken',     'Slow-cooked BBQ chicken with caramelized onions',                    429,  FALSE, 800,  TRUE),
  (4, 'Grilled Veggie Paradise','Grilled zucchini, eggplant, tomatoes with herb oil',                349,  TRUE,  560,  TRUE),
  (5, 'Mango Habanero',        'Seasonal mango salsa with habanero kick (Summer special)',            399,  TRUE,  640,  TRUE),
  (1, 'Farm Fresh Chicken',    'Roasted chicken, fresh veggies, creamy white sauce',                 419,  FALSE, 760,  TRUE)
ON CONFLICT DO NOTHING;

-- Demo Coupons
INSERT INTO coupons (code, discount_type, discount_value, min_order_value, max_uses, is_active) VALUES
  ('WELCOME20', 'PERCENT', 20, 200, 1000, TRUE),
  ('FLAT50',    'FLAT',    50, 300, 500,  TRUE),
  ('SAVE30',    'PERCENT', 30, 500, 200,  TRUE)
ON CONFLICT (code) DO NOTHING;
