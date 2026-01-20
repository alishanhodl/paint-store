# Paint Store Backend Implementation Guide

## Overview

This document provides a comprehensive walkthrough of how the Paint Store Billing & Inventory Management System backend was built using FastAPI, SQLAlchemy, and PostgreSQL. The backend follows a layered architecture with clear separation between routing, business logic (services), and data access layers.

---

## Phase 1: Project Setup and Foundation

### 1.1 Initial Project Structure

The first step in building the backend was establishing a clean, scalable project structure. We created the main project directory and organized it following Python best practices for FastAPI applications. The structure separates concerns into distinct modules: core configuration, database models, API routes, schemas for data validation, and services for business logic.

The directory structure we established looks like this:

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── security.py
│   │   └── dependencies.py
│   ├── db/
│   │   ├── __init__.py
│   │   ├── base.py
│   │   └── session.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── brand.py
│   │   ├── bucket_size.py
│   │   ├── paint_inventory.py
│   │   ├── accessory.py
│   │   └── bill.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── brand.py
│   │   ├── bucket_size.py
│   │   ├── paint_inventory.py
│   │   ├── accessory.py
│   │   ├── bill.py
│   │   └── dashboard.py
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── brands.py
│   │   ├── bucket_sizes.py
│   │   ├── inventory.py
│   │   ├── accessories.py
│   │   ├── billing.py
│   │   └── dashboard.py
│   └── services/
│       ├── __init__.py
│       ├── user_service.py
│       ├── brand_service.py
│       ├── bucket_size_service.py
│       ├── inventory_service.py
│       ├── accessory_service.py
│       ├── billing_service.py
│       └── dashboard_service.py
├── alembic/
│   ├── versions/
│   └── env.py
├── alembic.ini
├── requirements.txt
└── .env
```

### 1.2 Virtual Environment and Dependencies

Before writing any code, we created an isolated Python virtual environment to manage our project dependencies. This ensures that the packages installed for this project don't conflict with other Python projects on the system. We executed `python -m venv venv` to create the virtual environment and then activated it using `source venv/bin/activate` on Linux.

With the virtual environment active, we installed all required packages. The core dependencies include FastAPI as our web framework, Uvicorn as the ASGI server to run the application, SQLAlchemy as our ORM for database operations, Alembic for database migrations, and several supporting libraries. The complete requirements.txt file contains:

```
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlalchemy==2.0.25
alembic==1.13.1
psycopg2-binary==2.9.9
python-jose[cryptography]==3.3.0
bcrypt==4.1.2
python-multipart==0.0.6
pydantic==2.5.3
pydantic-settings==2.1.0
python-dotenv==1.0.0
```

We installed these packages by running `pip install -r requirements.txt`. Each package serves a specific purpose: FastAPI provides the web framework with automatic API documentation, Uvicorn serves as our production-ready ASGI server, SQLAlchemy handles all database interactions through its ORM, Alembic manages database schema migrations, psycopg2-binary provides PostgreSQL database connectivity, python-jose handles JWT token creation and verification, bcrypt provides secure password hashing, and Pydantic handles data validation and serialization.

### 1.3 Environment Configuration

We created a `.env` file to store sensitive configuration values outside of our source code. This file contains the database connection URL, JWT secret key, and other environment-specific settings. The configuration module (`app/core/config.py`) uses Pydantic's settings management to load these values automatically:

```
DATABASE_URL=postgresql://postgres:123@localhost:5432/paints
SECRET_KEY=paint-store-secret-key-change-in-production-2024
DEBUG=True
```

The config.py file defines a Settings class that inherits from Pydantic's BaseSettings. This class automatically reads environment variables and provides type validation. We defined settings for the application name, debug mode, database URL, JWT algorithm, access token expiration time, and API version prefix.

---

## Phase 2: Database Design and Setup

### 2.1 PostgreSQL Database Creation

Before connecting our application to a database, we needed to create the PostgreSQL database itself. Using pgAdmin (a PostgreSQL administration tool), we created a new database named "paints". This involved right-clicking on the Databases node in pgAdmin, selecting "Create > Database", and entering "paints" as the database name. The database was created under the default postgres user.

The connection string format for PostgreSQL follows this pattern: `postgresql://username:password@host:port/database_name`. For our local development, this became `postgresql://postgres:123@localhost:5432/paints`, where postgres is the username, 123 is the password, localhost:5432 is the default PostgreSQL server address, and paints is our database name.

### 2.2 Database Connection Module

The database session management is handled in `app/db/session.py`. We use SQLAlchemy's `create_engine` function to establish a connection pool to PostgreSQL. The engine is configured with our database URL from the settings. We then create a `SessionLocal` class using SQLAlchemy's `sessionmaker`, which provides database sessions for each request.

The `get_db` function is a dependency that yields database sessions. It creates a new session for each request, yields it for use in our route handlers, and ensures the session is properly closed after the request completes, even if an error occurs. This pattern prevents connection leaks and ensures proper resource management.

### 2.3 SQLAlchemy Models

We designed six main database models to represent our business entities. Each model is defined as a Python class that inherits from SQLAlchemy's declarative base.

**User Model**: The User model stores authentication and authorization information. It includes fields for id (primary key), name, email (unique), password_hash (storing bcrypt-hashed passwords), role (an enum with values SUPER_ADMIN, ADMIN, USER), is_active flag, and timestamp fields. The role field uses SQLAlchemy's Enum type to ensure only valid roles can be stored.

**Brand Model**: Represents paint brands in the system. It has a simple structure with id, name (unique), description, and timestamps. This model has a one-to-many relationship with PaintInventory - one brand can have many paint inventory items.

**BucketSize Model**: Stores the different sizes of paint buckets available. It includes id, size_label (like "1L", "4L", "20L"), size_in_grams for the actual weight, and timestamps. This model also has a one-to-many relationship with PaintInventory.

**PaintInventory Model**: This is a central model that represents actual paint stock. It has foreign keys to both Brand and BucketSize, creating a many-to-one relationship with each. Additional fields include price, quantity (current stock), low_stock_threshold, and timestamps. We added hybrid properties like `is_low_stock` that computes whether the current quantity is below the threshold.

**Accessory Model**: Stores non-paint items like brushes, rollers, and sandpaper. It has fields for name, description, price, quantity, low_stock_threshold, and timestamps. Similar to PaintInventory, it has an `is_low_stock` computed property.

**Bill and BillItem Models**: These two models work together to represent sales transactions. The Bill model stores header information: bill_number (auto-generated unique identifier), customer_name, customer_phone, total_amount, discount, final_amount, notes, and created_by (foreign key to User). The BillItem model stores line items with item_type (PAINT or ACCESSORY enum), reference_id (pointing to either PaintInventory or Accessory), quantity, unit_price, and total_price. A Bill has a one-to-many relationship with BillItems.

### 2.4 Alembic Migration Setup

After defining our models, we needed a way to create the actual database tables. Alembic provides database migration capabilities, allowing us to version control our database schema and apply changes incrementally.

We initialized Alembic by running `alembic init alembic` in the backend directory. This created the alembic directory structure and the alembic.ini configuration file. We then modified `alembic/env.py` to import our SQLAlchemy models and use our database URL from the settings.

The key modifications to env.py included importing our Base class (which contains metadata about all our models) and setting the `target_metadata` variable to `Base.metadata`. We also configured it to read the database URL from our settings rather than the alembic.ini file.

### 2.5 Generating and Running Migrations

With Alembic configured, we generated our initial migration by running `alembic revision --autogenerate -m "Initial migration"`. Alembic compared our model definitions against the database (which was empty) and generated a migration script containing all the SQL commands needed to create our tables.

The generated migration file in `alembic/versions/` contains two functions: `upgrade()` which creates all tables with their columns, constraints, and indexes, and `downgrade()` which drops all tables to reverse the migration if needed.

We applied the migration by running `alembic upgrade head`. This executed the upgrade function, creating all six tables in our PostgreSQL database with proper foreign key relationships, indexes on frequently queried columns, and enum types for role and item_type fields.

---

## Phase 3: Authentication and Security

### 3.1 Password Hashing

Security is paramount for any application handling user credentials. We implemented password hashing using the bcrypt library directly (after encountering compatibility issues with passlib and newer bcrypt versions). The `app/core/security.py` module contains two password functions.

The `get_password_hash` function takes a plain text password, generates a random salt using bcrypt, and returns the hashed password. The salt is automatically included in the hash output, so we don't need to store it separately. The `verify_password` function takes a plain password and a stored hash, then uses bcrypt's checkpw function to verify if they match.

### 3.2 JWT Token Implementation

For stateless authentication, we implemented JSON Web Tokens (JWT). The `create_access_token` function creates a token containing the user's email (as the "sub" claim) and an expiration timestamp. We use the python-jose library to encode this data with our secret key using the HS256 algorithm.

The `decode_access_token` function reverses this process, taking a token string, verifying its signature, checking the expiration, and returning the payload if valid. If the token is invalid, expired, or tampered with, this function returns None.

### 3.3 Authentication Dependencies

FastAPI's dependency injection system makes it easy to protect routes. We created several dependency functions in `app/core/dependencies.py`.

The `get_current_user` dependency extracts the JWT token from the Authorization header, decodes it, retrieves the user from the database by email, and returns the user object. If any step fails, it raises an HTTP 401 Unauthorized exception.

Building on this, we created `get_current_active_user` which additionally checks that the user's is_active flag is True. The `is_admin` dependency checks if the user's role is either ADMIN or SUPER_ADMIN. The `is_super_admin` dependency checks specifically for the SUPER_ADMIN role. These dependencies can be added to any route to enforce authentication and authorization requirements.

---

## Phase 4: API Development with Service Layer

### 4.1 Pydantic Schemas

Before creating our API endpoints, we defined Pydantic schemas for request and response validation. Pydantic schemas serve multiple purposes: they validate incoming request data, serialize outgoing response data, and generate automatic API documentation.

For each model, we typically created three schemas: a Create schema (for POST requests), an Update schema (for PUT/PATCH requests with optional fields), and a Response schema (for API responses). For example, BrandCreate requires name and optional description, BrandUpdate makes both fields optional, and Brand (response) includes all fields plus id and timestamps.

The schemas use Pydantic's field validators to enforce business rules. For instance, the email field in UserCreate uses Pydantic's EmailStr type for automatic email format validation.

### 4.2 Service Layer Architecture

Initially, we placed business logic directly in our route handlers. However, during development, we recognized the need for better code organization and refactored to use a service layer. This decision was made after discussing the architecture and agreeing that separating business logic from HTTP handling would make the code more maintainable, testable, and professional.

Each service module (like `brand_service.py`) contains functions for CRUD operations and any additional business logic. For example, the brand service has functions for get_all_brands, get_brand_by_id, get_brand_by_name, create_brand, update_brand, and delete_brand.

The billing service contains the most complex logic. When creating a bill, it must: validate that all referenced items exist, check that sufficient stock is available, calculate line item totals, apply discounts, generate a unique bill number, create the bill and bill items in the database, and deduct stock from inventory - all within a database transaction to ensure data consistency.

### 4.3 Router Implementation

The routers (in `app/routers/`) define our API endpoints using FastAPI's APIRouter. Each router handles a specific resource and delegates to the corresponding service for business logic.

**Auth Router** (`/api/v1/auth`): Provides endpoints for login (returns JWT token), registration (creates new users), and getting current user info. The login endpoint accepts form data (username/password) and returns an access token. Registration is restricted to admins for creating new users.

**Brands Router** (`/api/v1/brands`): Standard CRUD endpoints. GET returns all brands (available to all authenticated users), POST creates a brand (admin only), PUT updates a brand (admin only), and DELETE removes a brand (admin only).

**Bucket Sizes Router** (`/api/v1/bucket-sizes`): Similar CRUD pattern for managing paint bucket sizes.

**Inventory Router** (`/api/v1/inventory/paint`): CRUD for paint inventory plus a special PATCH endpoint for stock updates. The GET endpoint supports filtering by brand_id and low_stock_only parameters.

**Accessories Router** (`/api/v1/accessories`): CRUD for accessory items with low_stock_only filter support.

**Billing Router** (`/api/v1/bills`): GET returns all bills with optional date range filtering, POST creates a new bill (triggering stock deduction), and GET by ID returns full bill details with line items.

**Dashboard Router** (`/api/v1/dashboard`): Single endpoint returning aggregated statistics including total counts, revenue, stock summaries by brand and size, low stock alerts, and recent bills.

### 4.4 Main Application Assembly

The `app/main.py` file ties everything together. It creates the FastAPI application instance with metadata for documentation, configures CORS middleware to allow requests from the frontend (running on localhost:3000 or localhost:5173), and includes all routers with the appropriate URL prefix.

We also added a lifespan context manager that runs on application startup. This checks if any users exist in the database, and if not, creates a default super admin user with email "admin@paintstore.com" and password "admin123". This ensures there's always a way to log into the system initially.

---

## Phase 5: Running and Testing

### 5.1 Starting the Server

To run the backend server, we navigate to the backend directory, activate the virtual environment, and run `uvicorn app.main:app --reload`. The `--reload` flag enables hot reloading during development, automatically restarting the server when code changes are detected.

The server starts on http://127.0.0.1:8000 by default. FastAPI automatically generates interactive API documentation at /docs (Swagger UI) and /redoc (ReDoc), allowing developers to explore and test the API directly from the browser.

### 5.2 Troubleshooting

During development, we encountered and resolved several issues:

**Passlib/Bcrypt Compatibility**: The newer version of bcrypt removed an attribute that passlib relied on for version detection. We resolved this by replacing passlib with direct bcrypt usage in our security module.

**Import Path Issues**: When starting the server with `uvicorn main:app`, we got "module not found" errors because main.py is inside the app package. The correct command is `uvicorn app.main:app` from the backend directory.

**Virtual Environment Location**: Running `source venv/bin/activate` from the wrong directory failed because the venv folder is inside the backend directory, not the project root.

---

## Conclusion

The backend implementation follows modern Python web development practices with FastAPI. Key architectural decisions include using SQLAlchemy ORM for database abstraction, Alembic for version-controlled migrations, JWT for stateless authentication, a service layer for business logic separation, and Pydantic for comprehensive data validation.

The resulting API is fully documented (via OpenAPI), type-safe, and ready for production deployment with proper error handling, authentication, and authorization throughout.
