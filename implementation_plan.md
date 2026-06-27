# 🍕 SmartPizza AI — System Design Document
## Intelligent Food Ordering & Delivery Optimization System

---

## 1. Executive Overview

**SmartPizza AI** is a full-stack, AI-powered pizza ordering and delivery platform where:
- **Customers** browse a dynamic menu, receive AI-based food recommendations, manage their cart, pay online, and track deliveries in real time.
- **Delivery Agents** receive optimized route assignments and update delivery status.
- **Admins** manage menus, coupons, users, and gain deep operational analytics.

---

## 2. High-Level Design (HLD)

### 2.1 System Architecture — Overview

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                          CLIENT TIER                                         │
│                                                                              │
│   ┌──────────────────────────────────────────────────────────────────────┐  │
│   │         React SPA  (Vite + React 18)                                 │  │
│   │  ┌───────────┐ ┌───────────┐ ┌──────────────┐ ┌──────────────────┐  │  │
│   │  │ Customer  │ │ Delivery  │ │    Admin     │ │  Shared/Public   │  │  │
│   │  │  Portal   │ │  Portal   │ │  Dashboard   │ │  (Menu, Auth)    │  │  │
│   │  └───────────┘ └───────────┘ └──────────────┘ └──────────────────┘  │  │
│   └──────────────────────────────────────────────────────────────────────┘  │
└───────────────────────────────┬──────────────────────────────────────────────┘
                                │ HTTPS / REST / WebSocket
┌───────────────────────────────▼──────────────────────────────────────────────┐
│                          API GATEWAY / NGINX (Reverse Proxy)                 │
│                   Rate Limiting · SSL Termination · Load Balancing           │
└───────────┬────────────────────────────┬─────────────────────────────────────┘
            │ /api/**                    │ /ws/** (WebSocket)
┌───────────▼────────────────────────────▼─────────────────────────────────────┐
│                     SPRING BOOT APPLICATION SERVER                            │
│                                                                               │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │                   Security Layer (Spring Security + JWT)               │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌───────────┐ │
│  │   Auth     │ │  Order /   │ │  Delivery  │ │  Payment   │ │  Admin    │ │
│  │ Controller │ │   Menu     │ │ Controller │ │ Controller │ │ Analytics │ │
│  │            │ │ Controller │ │            │ │            │ │Controller │ │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘ └─────┬──────┘ └─────┬─────┘ │
│        │              │              │              │              │         │
│  ┌─────▼──────────────▼──────────────▼──────────────▼──────────────▼──────┐ │
│  │              SERVICE LAYER (Business Logic + DTO Mapping)              │ │
│  └─────────────────────────────────┬──────────────────────────────────────┘ │
│                                    │                                         │
│  ┌─────────────────────────────────▼──────────────────────────────────────┐ │
│  │          REPOSITORY LAYER (Spring Data JPA / Hibernate)               │ │
│  └─────────────────────────────────┬──────────────────────────────────────┘ │
└───────────────────────────────────┬─────────────────────────────────────────┘
                                    │
         ┌──────────────────────────┼─────────────────────────┐
         │                          │                          │
┌────────▼────────┐      ┌──────────▼──────────┐    ┌────────▼──────────┐
│  PostgreSQL DB  │      │   Redis Cache        │    │  AI Engine        │
│  (pgAdmin 4)    │      │   (Sessions/Cart)    │    │  (Gemini/OpenAI)  │
└─────────────────┘      └─────────────────────┘    └───────────────────┘
```

---

### 2.2 Tech Stack (Exactly as Specified)

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18 + Vite | SPA framework |
| **State Management** | Redux Toolkit + Context API | Global state (cart, auth, theme) |
| **Routing** | React Router v6 | Protected routes, role-based navigation |
| **HTTP Client** | Axios (with interceptors) | API calls + JWT token injection |
| **Styling** | Vanilla CSS + CSS Variables | Modern UI, dark mode, animations |
| **Real-time** | WebSocket (SockJS + STOMP) | Live delivery tracking |
| **Backend** | Spring Boot 3.x (Java 17) | REST API server |
| **Security** | Spring Security + JWT (jjwt) | Auth + role-based access |
| **ORM** | Spring Data JPA + Hibernate | DB abstraction |
| **API Docs** | Swagger / OpenAPI 3.0 | Auto-generated REST docs |
| **Database** | PostgreSQL 15 (pgAdmin 4) | Primary data store |
| **Cache** | Redis | Cart sessions, rate limiting |
| **Payment** | Razorpay / Stripe API | Checkout + webhooks |
| **AI** | Gemini API / OpenAI GPT | Recommendations, ETA, chatbot |
| **Maps** | Google Maps JS API + Routes API | Live tracking + route optimization |
| **Deployment** | Docker + Docker Compose | Containerized services |

---

### 2.3 User Roles & Access Control

```
┌──────────────────────────────────────────────────────────────┐
│                        RBAC Matrix                           │
├────────────────────┬──────────┬───────────┬──────────────────┤
│ Feature            │ Customer │ Delivery  │    Admin         │
├────────────────────┼──────────┼───────────┼──────────────────┤
│ Browse Menu        │    ✅    │    ❌     │       ✅         │
│ Place Order        │    ✅    │    ❌     │       ❌         │
│ AI Recommendations │    ✅    │    ❌     │       ❌         │
│ Track Delivery     │    ✅    │    ✅     │       ✅         │
│ Update Del. Status │    ❌    │    ✅     │       ✅         │
│ View Analytics     │    ❌    │    ❌     │       ✅         │
│ Manage Menu        │    ❌    │    ❌     │       ✅         │
│ Manage Coupons     │    ❌    │    ❌     │       ✅         │
│ View All Orders    │    ❌    │    ❌     │       ✅         │
└────────────────────┴──────────┴───────────┴──────────────────┘
```

---

### 2.4 Module-Level HLD

#### Module 1 – Authentication & User Roles
```
Frontend Login/Register Form
    → POST /api/auth/login or /api/auth/register
    → Spring Security authenticates against DB
    → JWT token issued (Access: 15min, Refresh: 7days)
    → Token stored in HttpOnly Cookie / localStorage
    → All subsequent requests carry Bearer token
    → Role decoded from JWT claims → route guard applied
```

#### Module 2 – Smart Ordering System
```
Customer browses Dynamic Menu (paginated, filterable)
    → Adds items to Cart (Redux state + Redis session)
    → Applies Coupon Code → validated by backend
    → AI suggests Smart Combos (Gemini API call)
    → Proceeds to Checkout
    → Order created in DB with PENDING status
```

#### Module 3 – AI Food Recommendation Engine
```
Customer visits menu / home
    → Frontend calls GET /api/ai/recommendations
    → Backend fetches user's order history from DB
    → Builds context prompt with history + season + time
    → Sends to Gemini API → receives ranked pizza list
    → Returns as DTOs to frontend
    → Displayed in "Recommended for You" carousel
```

#### Module 4 – Delivery Tracking & Optimization
```
Order confirmed → Delivery agent assigned (admin/auto)
    → Agent location updated every 10s via WebSocket
    → Google Routes API calculates optimal path
    → Gemini API predicts ETA based on distance + traffic
    → Customer sees live map with agent pin
    → Status updates: PREPARING → OUT_FOR_DELIVERY → DELIVERED
```

#### Module 5 – Billing & Payments
```
Checkout total computed (items + tax 18% GST - discount)
    → Frontend loads Razorpay/Stripe SDK
    → Backend creates payment order → order_id returned
    → Customer completes payment on hosted UI
    → Webhook from Razorpay/Stripe → backend confirms
    → Invoice PDF generated (iText/Apache PDFBox)
    → Stored in DB, emailed to customer
```

#### Module 6 – Admin Analytics Dashboard
```
Admin logs in → Analytics Dashboard
    → Revenue charts (Chart.js / Recharts)
    → Order heatmaps by city zone (Leaflet.js)
    → Delivery agent performance table
    → Customer trend analysis (AI-powered insights via Gemini)
    → All data served from optimized PostgreSQL aggregate queries
```

---

## 3. Low-Level Design (LLD)

### 3.1 Project Folder Structure

#### 3.1.1 Frontend (React + Vite)
```
smart-pizza-frontend/
├── public/
│   └── favicon.ico
├── src/
│   ├── api/                         # Axios instances & API calls
│   │   ├── axiosInstance.js         # Base Axios config + interceptors
│   │   ├── authApi.js
│   │   ├── menuApi.js
│   │   ├── orderApi.js
│   │   ├── aiApi.js
│   │   ├── deliveryApi.js
│   │   └── paymentApi.js
│   ├── assets/                      # Images, icons, fonts
│   ├── components/                  # Reusable UI components
│   │   ├── common/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── ProtectedRoute.jsx   # Route guard by role
│   │   ├── menu/
│   │   │   ├── MenuCard.jsx
│   │   │   ├── MenuFilter.jsx
│   │   │   └── ComboCard.jsx
│   │   ├── cart/
│   │   │   ├── CartDrawer.jsx
│   │   │   ├── CartItem.jsx
│   │   │   └── CouponInput.jsx
│   │   ├── order/
│   │   │   ├── OrderSummary.jsx
│   │   │   └── OrderStatusBadge.jsx
│   │   ├── delivery/
│   │   │   ├── LiveMap.jsx          # Google Maps + WebSocket
│   │   │   └── DeliveryTimeline.jsx
│   │   ├── ai/
│   │   │   ├── RecommendationCarousel.jsx
│   │   │   └── AIChatbot.jsx
│   │   └── admin/
│   │       ├── RevenueChart.jsx
│   │       ├── OrderHeatmap.jsx
│   │       ├── DeliveryPerformance.jsx
│   │       └── CustomerTrends.jsx
│   ├── context/
│   │   ├── AuthContext.jsx           # Login state, user info
│   │   └── ThemeContext.jsx          # Dark/light mode
│   ├── hooks/                        # Custom React hooks
│   │   ├── useAuth.js
│   │   ├── useCart.js
│   │   ├── useWebSocket.js
│   │   └── useDebounce.js
│   ├── pages/                        # Route-level pages
│   │   ├── public/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── customer/
│   │   │   ├── MenuDashboard.jsx
│   │   │   ├── CartCheckout.jsx
│   │   │   ├── AIRecommended.jsx
│   │   │   ├── OrderHistory.jsx
│   │   │   ├── LiveTracking.jsx
│   │   │   └── PaymentPage.jsx
│   │   ├── delivery/
│   │   │   └── DeliveryDashboard.jsx
│   │   └── admin/
│   │       ├── AdminDashboard.jsx
│   │       ├── MenuManagement.jsx
│   │       ├── OrderManagement.jsx
│   │       ├── CouponManagement.jsx
│   │       └── AnalyticsDashboard.jsx
│   ├── redux/
│   │   ├── store.js
│   │   └── slices/
│   │       ├── authSlice.js
│   │       ├── cartSlice.js
│   │       ├── orderSlice.js
│   │       └── notificationSlice.js
│   ├── routes/
│   │   └── AppRouter.jsx            # All routes + protected guards
│   ├── utils/
│   │   ├── formatCurrency.js
│   │   ├── validators.js
│   │   └── tokenUtils.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css                    # Design tokens, CSS variables
├── .env
├── vite.config.js
└── package.json
```

#### 3.1.2 Backend (Spring Boot)
```
smart-pizza-backend/
└── src/main/java/com/smartpizza/
    ├── config/
    │   ├── SecurityConfig.java       # JWT filter chain, CORS
    │   ├── SwaggerConfig.java        # OpenAPI 3.0 config
    │   ├── WebSocketConfig.java      # STOMP over SockJS
    │   └── RedisConfig.java
    ├── controller/
    │   ├── AuthController.java
    │   ├── MenuController.java
    │   ├── CartController.java
    │   ├── OrderController.java
    │   ├── AIController.java
    │   ├── DeliveryController.java
    │   ├── PaymentController.java
    │   └── AdminController.java
    ├── service/
    │   ├── AuthService.java
    │   ├── MenuService.java
    │   ├── CartService.java
    │   ├── OrderService.java
    │   ├── AIRecommendationService.java
    │   ├── DeliveryService.java
    │   ├── PaymentService.java
    │   ├── InvoiceService.java
    │   └── AnalyticsService.java
    ├── repository/
    │   ├── UserRepository.java
    │   ├── MenuItemRepository.java
    │   ├── OrderRepository.java
    │   ├── OrderItemRepository.java
    │   ├── CartRepository.java
    │   ├── CouponRepository.java
    │   ├── DeliveryRepository.java
    │   └── PaymentRepository.java
    ├── entity/
    │   ├── User.java
    │   ├── MenuItem.java
    │   ├── Order.java
    │   ├── OrderItem.java
    │   ├── Cart.java
    │   ├── CartItem.java
    │   ├── Coupon.java
    │   ├── DeliveryTracking.java
    │   └── Payment.java
    ├── dto/
    │   ├── request/
    │   │   ├── LoginRequest.java
    │   │   ├── RegisterRequest.java
    │   │   ├── OrderRequest.java
    │   │   ├── CartRequest.java
    │   │   └── PaymentRequest.java
    │   └── response/
    │       ├── AuthResponse.java
    │       ├── MenuItemResponse.java
    │       ├── OrderResponse.java
    │       ├── AIRecommendationResponse.java
    │       └── AnalyticsResponse.java
    ├── exception/
    │   ├── GlobalExceptionHandler.java   # @ControllerAdvice
    │   ├── ResourceNotFoundException.java
    │   ├── UnauthorizedException.java
    │   └── PaymentException.java
    ├── security/
    │   ├── JwtUtil.java
    │   ├── JwtAuthFilter.java
    │   └── CustomUserDetailsService.java
    ├── websocket/
    │   └── DeliveryWebSocketController.java
    └── SmartPizzaApplication.java
```

---

### 3.2 Database Design (PostgreSQL / pgAdmin 4)

#### Entity-Relationship Overview
```
users ──< orders ──< order_items >── menu_items
  │                                      │
  │                                 categories
  │
  ├──< carts ──< cart_items
  │
  ├──< delivery_tracking
  │
  └──< payments
```

#### Table Definitions

**`users`**
```sql
CREATE TABLE users (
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
CREATE INDEX idx_users_email ON users(email);
```

**`categories`**
```sql
CREATE TABLE categories (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    image_url   TEXT
);
```

**`menu_items`**
```sql
CREATE TABLE menu_items (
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
    tags         TEXT[],
    created_at   TIMESTAMP      DEFAULT NOW()
);
CREATE INDEX idx_menu_category ON menu_items(category_id);
CREATE INDEX idx_menu_available ON menu_items(is_available);
```

**`coupons`**
```sql
CREATE TABLE coupons (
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
```

**`orders`**
```sql
CREATE TABLE orders (
    id             BIGSERIAL PRIMARY KEY,
    user_id        BIGINT REFERENCES users(id),
    coupon_id      BIGINT REFERENCES coupons(id),
    subtotal       NUMERIC(10,2) NOT NULL,
    discount       NUMERIC(10,2) DEFAULT 0,
    tax            NUMERIC(10,2) NOT NULL,
    total          NUMERIC(10,2) NOT NULL,
    status         VARCHAR(30)   NOT NULL
                   CHECK (status IN ('PENDING','CONFIRMED','PREPARING',
                                     'OUT_FOR_DELIVERY','DELIVERED','CANCELLED')),
    delivery_address TEXT NOT NULL,
    delivery_lat   DOUBLE PRECISION,
    delivery_lng   DOUBLE PRECISION,
    notes          TEXT,
    created_at     TIMESTAMP DEFAULT NOW(),
    updated_at     TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_orders_user    ON orders(user_id);
CREATE INDEX idx_orders_status  ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
```

**`order_items`**
```sql
CREATE TABLE order_items (
    id           BIGSERIAL PRIMARY KEY,
    order_id     BIGINT REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id BIGINT REFERENCES menu_items(id),
    quantity     INTEGER        NOT NULL,
    unit_price   NUMERIC(10,2)  NOT NULL,
    total_price  NUMERIC(10,2)  NOT NULL
);
CREATE INDEX idx_order_items_order ON order_items(order_id);
```

**`delivery_tracking`**
```sql
CREATE TABLE delivery_tracking (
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
CREATE INDEX idx_delivery_order ON delivery_tracking(order_id);
```

**`payments`**
```sql
CREATE TABLE payments (
    id                  BIGSERIAL PRIMARY KEY,
    order_id            BIGINT REFERENCES orders(id),
    gateway             VARCHAR(20) CHECK (gateway IN ('RAZORPAY','STRIPE')),
    gateway_order_id    VARCHAR(255),
    gateway_payment_id  VARCHAR(255),
    amount              NUMERIC(10,2) NOT NULL,
    currency            VARCHAR(10)   DEFAULT 'INR',
    status              VARCHAR(20)   CHECK (status IN ('PENDING','SUCCESS','FAILED','REFUNDED')),
    invoice_url         TEXT,
    paid_at             TIMESTAMP,
    created_at          TIMESTAMP DEFAULT NOW()
);
```

**`ai_recommendation_logs`**
```sql
CREATE TABLE ai_recommendation_logs (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    prompt_context  TEXT,
    response_data   JSONB,
    created_at      TIMESTAMP DEFAULT NOW()
);
```

---

### 3.3 REST API Design (OpenAPI / Swagger)

#### Auth APIs
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| POST | `/api/auth/refresh` | Authenticated | Refresh access token |
| POST | `/api/auth/logout` | Authenticated | Invalidate token |

#### Menu APIs
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/menu/items` | Public | Get all menu items (paginated, filterable) |
| GET | `/api/menu/items/{id}` | Public | Get single item |
| GET | `/api/menu/categories` | Public | List categories |
| POST | `/api/menu/items` | Admin | Add menu item |
| PUT | `/api/menu/items/{id}` | Admin | Update menu item |
| DELETE | `/api/menu/items/{id}` | Admin | Remove menu item |

#### Cart & Order APIs
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/cart` | Customer | Get cart |
| POST | `/api/cart/add` | Customer | Add to cart |
| PUT | `/api/cart/update` | Customer | Update quantity |
| DELETE | `/api/cart/remove/{itemId}` | Customer | Remove item |
| POST | `/api/cart/coupon` | Customer | Apply coupon |
| POST | `/api/orders` | Customer | Place order |
| GET | `/api/orders` | Customer/Admin | Get orders |
| GET | `/api/orders/{id}` | Customer/Admin | Get single order |
| PUT | `/api/orders/{id}/cancel` | Customer | Cancel order |
| PUT | `/api/orders/{id}/status` | Admin/Delivery | Update status |

#### AI APIs
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/ai/recommendations` | Customer | Personalized pizza picks |
| GET | `/api/ai/combos` | Customer | AI combo suggestions |
| POST | `/api/ai/chat` | Customer | AI chatbot query |
| GET | `/api/ai/eta/{orderId}` | Customer | AI ETA prediction |

#### Delivery APIs
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/delivery/orders` | Delivery | Get assigned orders |
| PUT | `/api/delivery/{orderId}/location` | Delivery | Update live location |
| GET | `/api/delivery/{orderId}/track` | Customer | Get tracking data |
| WebSocket | `/ws/delivery/{orderId}` | Customer | Real-time tracking feed |

#### Payment APIs
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/payments/create-order` | Customer | Init payment |
| POST | `/api/payments/verify` | Customer | Verify signature |
| POST | `/api/payments/webhook` | System | Razorpay/Stripe webhook |
| GET | `/api/payments/{orderId}/invoice` | Customer | Download invoice PDF |

#### Admin APIs
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/admin/analytics/revenue` | Admin | Revenue summary |
| GET | `/api/admin/analytics/orders` | Admin | Order stats/heatmap |
| GET | `/api/admin/analytics/delivery` | Admin | Agent performance |
| GET | `/api/admin/analytics/customers` | Admin | Customer trends |
| GET | `/api/admin/users` | Admin | All users |
| POST | `/api/admin/coupons` | Admin | Create coupon |
| GET | `/api/admin/coupons` | Admin | List coupons |

---

### 3.4 JWT Security Flow (LLD)

```
1. Client sends credentials → POST /api/auth/login
2. AuthController → AuthService.authenticate()
3. CustomUserDetailsService.loadUserByUsername(email)
4. PasswordEncoder.matches(raw, hashed)
5. JwtUtil.generateToken(UserDetails, roles)  → access_token (15min)
6. JwtUtil.generateRefreshToken()             → refresh_token (7days)
7. Response: { access_token, refresh_token, role, userId }

Subsequent Requests:
1. Frontend Axios interceptor: adds "Authorization: Bearer <token>"
2. JwtAuthFilter.doFilterInternal() extracts + validates token
3. Sets SecurityContextHolder with UsernamePasswordAuthenticationToken
4. Controller receives authenticated principal

Token Refresh:
1. Axios response interceptor catches 401
2. Calls POST /api/auth/refresh with refresh_token
3. New access_token returned → original request retried
```

---

### 3.5 AI Recommendation Engine (LLD)

```java
// AIRecommendationService.java — Logic Flow

public AIRecommendationResponse getRecommendations(Long userId) {

    // Step 1: Fetch user's last 10 orders
    List<OrderItem> history = orderItemRepo.findRecentByUser(userId, 10);

    // Step 2: Extract favorite items & categories
    Map<String, Long> itemFrequency = history.stream()
        .collect(groupingBy(i -> i.getMenuItem().getName(), counting()));

    // Step 3: Get current season + time of day
    String season = SeasonUtils.getCurrentSeason();
    String mealTime = TimeUtils.getMealTime(); // breakfast/lunch/dinner

    // Step 4: Build Gemini prompt
    String prompt = """
        You are a pizza recommendation AI. Based on this customer's order history:
        %s
        Current season: %s, Meal time: %s.
        Suggest 5 personalized pizza options from this menu:
        %s
        Return as JSON array with fields: id, name, reason.
        """.formatted(itemFrequency, season, mealTime, menuService.getAllNames());

    // Step 5: Call Gemini API
    String geminiResponse = geminiClient.generate(prompt);

    // Step 6: Parse JSON response → DTOs
    return aiResponseParser.parse(geminiResponse);
}
```

---

### 3.6 WebSocket Delivery Tracking (LLD)

```
Backend (Spring Boot STOMP):
├── Config: @EnableWebSocketMessageBroker
├── Endpoint: /ws (SockJS fallback)
├── Topic: /topic/delivery/{orderId}
└── Controller: @MessageMapping("/delivery/update")
    → Broadcasts location to subscribers

Frontend:
├── useWebSocket.js hook
│   ├── SockJS connect to /ws
│   ├── STOMP subscribe /topic/delivery/{orderId}
│   ├── On message: update Redux state with lat/lng
│   └── LiveMap.jsx: moves Google Maps marker smoothly

Flow:
Delivery Agent app → PUT /api/delivery/{orderId}/location
    → DeliveryController → DeliveryService
    → Saves to delivery_tracking table
    → SimpMessagingTemplate.convertAndSend() → WebSocket broadcast
    → Customer's LiveMap updates in real time
```

---

### 3.7 Payment Flow (LLD — Razorpay)

```
1. Customer clicks "Pay Now"
2. Frontend → POST /api/payments/create-order { orderId, amount }
3. Backend:
   → razorpayClient.orders.create({ amount, currency, receipt })
   → Returns razorpay_order_id
4. Frontend loads Razorpay checkout SDK:
   → new Razorpay({ key, amount, order_id, ... }).open()
5. Customer completes payment (UPI / Card / Wallet)
6. Razorpay → Frontend success callback
   { razorpay_payment_id, razorpay_order_id, razorpay_signature }
7. Frontend → POST /api/payments/verify { signature data }
8. Backend:
   → HMAC-SHA256 verify signature
   → Update payment record status = SUCCESS
   → Update order status = CONFIRMED
   → Generate invoice PDF (Apache PDFBox)
   → Store invoice URL
9. Frontend: redirect to Order Confirmation page
```

---

### 3.8 Admin Analytics — Optimized Queries

```sql
-- Revenue by day (last 30 days)
SELECT DATE(created_at) AS day,
       SUM(total)       AS revenue,
       COUNT(*)         AS order_count
FROM orders
WHERE status = 'DELIVERED'
  AND created_at >= NOW() - INTERVAL '30 days'
GROUP BY day ORDER BY day;

-- Top 5 selling pizzas
SELECT mi.name, SUM(oi.quantity) AS total_sold
FROM order_items oi
JOIN menu_items mi ON oi.menu_item_id = mi.id
JOIN orders o ON oi.order_id = o.id
WHERE o.status = 'DELIVERED'
GROUP BY mi.name
ORDER BY total_sold DESC
LIMIT 5;

-- Order heatmap by delivery zone
SELECT delivery_lat, delivery_lng, COUNT(*) AS density
FROM orders
WHERE status = 'DELIVERED'
GROUP BY delivery_lat, delivery_lng;

-- Delivery agent performance
SELECT u.name,
       COUNT(dt.id)                     AS deliveries,
       AVG(EXTRACT(EPOCH FROM (dt.delivered_at - dt.assigned_at))/60) AS avg_minutes
FROM delivery_tracking dt
JOIN users u ON dt.agent_id = u.id
WHERE dt.delivered_at IS NOT NULL
GROUP BY u.name ORDER BY avg_minutes;
```

---

### 3.9 Global Exception Handling (LLD)

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(404)
            .body(new ErrorResponse("NOT_FOUND", ex.getMessage()));
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ErrorResponse> handleUnauthorized(UnauthorizedException ex) {
        return ResponseEntity.status(401)
            .body(new ErrorResponse("UNAUTHORIZED", ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = ex.getBindingResult().getFieldErrors().stream()
            .collect(toMap(FieldError::getField, FieldError::getDefaultMessage));
        return ResponseEntity.status(400)
            .body(new ErrorResponse("VALIDATION_ERROR", "Invalid input", errors));
    }

    @ExceptionHandler(PaymentException.class)
    public ResponseEntity<ErrorResponse> handlePayment(PaymentException ex) {
        return ResponseEntity.status(402)
            .body(new ErrorResponse("PAYMENT_FAILED", ex.getMessage()));
    }
}
```

---

### 3.10 Form Validation (Frontend — React Hook Form pattern)

```javascript
// validators.js — reusable validation rules
export const emailRules = {
  required: "Email is required",
  pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid email format" }
};

export const passwordRules = {
  required: "Password is required",
  minLength: { value: 8, message: "Minimum 8 characters" },
  pattern: { value: /^(?=.*[A-Z])(?=.*\d)/, message: "Must contain uppercase and number" }
};

// LoginPage.jsx — controlled component with state validation
const [errors, setErrors] = useState({});
const validate = () => {
  const errs = {};
  if (!email.match(/^\S+@\S+\.\S+$/)) errs.email = "Invalid email";
  if (password.length < 8) errs.password = "Min 8 characters";
  setErrors(errs);
  return Object.keys(errs).length === 0;
};
```

---

## 4. Screens & UI Component Map

| Screen | Route | Components Used |
|--------|-------|-----------------|
| Landing Page | `/` | Navbar, Hero, FeaturedMenu |
| Login | `/login` | LoginForm, FormValidation |
| Register | `/register` | RegisterForm, FormValidation |
| Menu Dashboard | `/menu` | MenuFilter, MenuCard, CartDrawer |
| AI Recommended | `/menu/recommended` | RecommendationCarousel, ComboCard |
| Cart & Checkout | `/cart` | CartItem, CouponInput, OrderSummary |
| Payment | `/payment` | PaymentForm, RazorpaySDK |
| Live Tracking | `/orders/:id/track` | LiveMap, DeliveryTimeline |
| Order History | `/orders` | OrderStatusBadge, OrderSummary |
| Delivery Dashboard | `/delivery` | DeliveryOrderList, LocationUpdater |
| Admin Dashboard | `/admin` | RevenueChart, OrderHeatmap, KPICards |
| Menu Management | `/admin/menu` | DataTable, MenuForm |
| Coupon Management | `/admin/coupons` | CouponForm, CouponTable |
| Analytics | `/admin/analytics` | Charts, CustomerTrends, AIInsights |

---

## 5. Deployment Architecture (Docker)

```yaml
# docker-compose.yml — Services
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: smartpizza
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: secret
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

  backend:
    build: ./smart-pizza-backend
    ports: ["8080:8080"]
    depends_on: [postgres, redis]
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/smartpizza
      JWT_SECRET: ${JWT_SECRET}
      GEMINI_API_KEY: ${GEMINI_API_KEY}
      RAZORPAY_KEY: ${RAZORPAY_KEY}

  frontend:
    build: ./smart-pizza-frontend
    ports: ["3000:80"]
    depends_on: [backend]

  pgadmin:
    image: dpage/pgadmin4
    ports: ["5050:80"]
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@smartpizza.com
      PGADMIN_DEFAULT_PASSWORD: admin

volumes:
  pgdata:
```

---

## 6. Rubric Coverage Summary

| Criteria | Implementation | Points |
|---|---|---|
| React Frontend Design | Modern UI, CSS Variables, dark mode, animations, Google Fonts | 10 |
| Component Architecture | Atomic components, custom hooks, context + redux | 10 |
| REST API Development | Full CRUD, Swagger/OpenAPI docs, versioned endpoints | 15 |
| Cart & Order Logic | Redux cart, coupon validation, order state machine | 10 |
| AI Recommendation Engine | Gemini API integration, history + season context | 10 |
| Delivery Optimization | WebSocket tracking, Google Routes API, AI ETA | 10 |
| Payment Integration | Razorpay/Stripe + webhook + invoice PDF | 10 |
| JWT Security | Spring Security, role-based access, refresh tokens | 10 |
| Frontend-Backend Integration | Axios interceptors, error handling, real-time WS | 10 |
| Validation & Error Handling | Global exception handler, frontend form validation | 5 |
| Deployment & Presentation | Docker Compose, pgAdmin, Swagger UI | 5 |
| **Total** | | **100** |
