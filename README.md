# Paint Store Billing & Inventory Management System

A full-stack web application for managing paint store inventory and billing operations, built with FastAPI (backend) and React TypeScript (frontend).

## Features

- 🔐 **Authentication & Authorization** - Role-based access control (Super Admin, Admin, User)
- 📊 **Dashboard** - Real-time analytics with charts and low-stock alerts
- 🎨 **Brand Management** - Manage paint brands
- 📏 **Bucket Size Management** - Configure available paint bucket sizes
- 📦 **Inventory Management** - Track paint inventory with brand and size associations
- 🛠️ **Accessories Management** - Manage non-paint items
- 🧾 **Billing System** - Point-of-sale interface with automatic stock deduction
- 📈 **Reports** - Stock summaries, revenue tracking, and recent bills

## Tech Stack

### Backend
- **Framework**: FastAPI
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy
- **Migrations**: Alembic
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: Pydantic

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Icons**: Lucide React
- **Styling**: Plain CSS with CSS Custom Properties

## Project Structure

```
paint-store/
├── backend/                 # FastAPI backend
│   ├── alembic/            # Database migrations
│   ├── app/
│   │   ├── core/           # Configuration, security, dependencies
│   │   ├── db/             # Database session management
│   │   ├── models/         # SQLAlchemy models
│   │   ├── routers/        # API endpoints
│   │   ├── schemas/        # Pydantic schemas
│   │   └── services/       # Business logic layer
│   ├── .env                # Environment variables (not in git)
│   └── requirements.txt    # Python dependencies
├── frontend/               # React TypeScript frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React context (Auth)
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   └── types/          # TypeScript type definitions
│   └── package.json        # Node dependencies
├── BACKEND_IMPLEMENTATION.md   # Detailed backend guide
└── FRONTEND_IMPLEMENTATION.md  # Detailed frontend guide
```

## Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL 13+
- npm or yarn

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/paint-store.git
cd paint-store
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cat > .env << EOF
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/paints
SECRET_KEY=your-secret-key-change-in-production
DEBUG=True
EOF

# Create PostgreSQL database (using psql or pgAdmin)
# Database name: paints

# Run migrations
alembic upgrade head

# Start the backend server
uvicorn app.main:app --reload
```

Backend will be available at: http://localhost:8000
- API Documentation: http://localhost:8000/docs
- Alternative Docs: http://localhost:8000/redoc

### 3. Frontend Setup

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

Frontend will be available at: http://localhost:5173

## Default Login Credentials

On first startup, a default Super Admin account is created:

- **Email**: admin@paintstore.com
- **Password**: admin123

⚠️ **Important**: Change these credentials in production!

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/register` - Register new user (admin only)

### Brands
- `GET /api/v1/brands` - List all brands
- `POST /api/v1/brands` - Create brand (admin only)
- `PUT /api/v1/brands/{id}` - Update brand (admin only)
- `DELETE /api/v1/brands/{id}` - Delete brand (admin only)

### Bucket Sizes
- `GET /api/v1/bucket-sizes` - List all bucket sizes
- `POST /api/v1/bucket-sizes` - Create bucket size (admin only)
- `PUT /api/v1/bucket-sizes/{id}` - Update bucket size (admin only)
- `DELETE /api/v1/bucket-sizes/{id}` - Delete bucket size (admin only)

### Inventory
- `GET /api/v1/inventory/paint` - List paint inventory (with filters)
- `POST /api/v1/inventory/paint` - Add inventory item (admin only)
- `PUT /api/v1/inventory/paint/{id}` - Update inventory (admin only)
- `PATCH /api/v1/inventory/paint/{id}/stock` - Update stock quantity (admin only)
- `DELETE /api/v1/inventory/paint/{id}` - Delete inventory (admin only)

### Accessories
- `GET /api/v1/accessories` - List accessories
- `POST /api/v1/accessories` - Create accessory (admin only)
- `PUT /api/v1/accessories/{id}` - Update accessory (admin only)
- `DELETE /api/v1/accessories/{id}` - Delete accessory (admin only)

### Billing
- `GET /api/v1/bills` - List all bills
- `POST /api/v1/bills` - Create new bill
- `GET /api/v1/bills/{id}` - Get bill details

### Dashboard
- `GET /api/v1/dashboard/summary` - Get dashboard statistics

## Development

### Running Tests

```bash
# Backend tests (if implemented)
cd backend
pytest

# Frontend tests (if implemented)
cd frontend
npm test
```

### Building for Production

```bash
# Backend - no build needed, deploy Python files

# Frontend
cd frontend
npm run build
# Output will be in frontend/dist/
```

## Database Migrations

```bash
# Create a new migration after model changes
alembic revision --autogenerate -m "Description of changes"

# Apply migrations
alembic upgrade head

# Rollback one migration
alembic downgrade -1
```

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@host:port/dbname
SECRET_KEY=your-secret-key-here
DEBUG=True
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue on GitHub.

## Acknowledgments

- FastAPI documentation
- React documentation
- SQLAlchemy documentation
- Recharts library
