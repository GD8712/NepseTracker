# NEPSE Mutual Fund Tracker

A comprehensive web application to track mutual funds in Nepal Stock Exchange (NEPSE) with automated web scraping capabilities.

## Features

- **Mutual Fund Management**: Add, list, and delete mutual funds with ticker symbols and source links
- **Price Tracking**: Manual price entry and automated web scraping from provided links
- **Data Visualization**: Interactive price charts and comprehensive price history tables
- **Daily Updates**: Automated daily price updates with duplicate prevention
- **Responsive Design**: Modern, mobile-friendly interface built with React and Tailwind CSS

## Technology Stack

- **Backend**: Encore.ts (TypeScript framework)
- **Frontend**: React with TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Database**: PostgreSQL
- **Cache**: Redis (optional)
- **Deployment**: Docker & Docker Compose

## Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nepse-mutual-fund-tracker
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Application: http://localhost
   - API: http://localhost:4000
   - Database: localhost:5432

## Manual Installation

### Prerequisites

- Node.js 20.x
- PostgreSQL 15+
- Redis (optional)

### Setup

1. **Install Encore CLI**
   ```bash
   npm install -g @encore/cli
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure database**
   ```bash
   # Set DATABASE_URL in .env
   echo "DATABASE_URL=postgresql://user:password@localhost:5432/nepse_mutual_fund" > .env
   ```

4. **Run database migrations**
   ```bash
   encore db migrate
   ```

5. **Start the application**
   ```bash
   encore run
   ```

## API Endpoints

### Mutual Fund Service
- `GET /mutualfunds` - List all mutual funds
- `GET /mutualfunds/:id` - Get single mutual fund
- `POST /mutualfunds` - Create mutual fund
- `DELETE /mutualfunds/:id` - Delete mutual fund
- `GET /mutualfunds/:id/prices` - Get price history
- `POST /mutualfunds/prices` - Add price entry

### Scraper Service
- `POST /scrape/:mutualFundId` - Scrape single mutual fund
- `POST /scrape/all` - Scrape all mutual funds

## Database Schema

### Mutual Funds Table
- `id` (BIGSERIAL, PRIMARY KEY)
- `ticker` (TEXT, NOT NULL, UNIQUE)
- `link` (TEXT, NOT NULL)

### Prices Table
- `id` (BIGSERIAL, PRIMARY KEY)
- `mutual_fund_id` (BIGINT, FOREIGN KEY)
- `date` (DATE, NOT NULL)
- `price` (DOUBLE PRECISION, NOT NULL)
- Unique constraint: `(mutual_fund_id, date)`

## Docker Configuration

The application includes a complete Docker setup with:

- **Multi-stage Dockerfile** for optimized builds
- **Docker Compose** with PostgreSQL, Redis, and Nginx
- **Health checks** for all services
- **Volume persistence** for database data
- **Nginx reverse proxy** with SSL support

### Services

- **app**: Main application (Port 4000)
- **postgres**: PostgreSQL database (Port 5432)
- **redis**: Redis cache (Port 6379)
- **nginx**: Reverse proxy (Ports 80/443)

## Development

### Project Structure
```
├── backend/
│   ├── mutualfund/     # Mutual fund service
│   └── scraper/        # Web scraping service
├── frontend/
│   ├── components/     # React components
│   └── pages/          # Application pages
├── docker-compose.yml  # Docker configuration
├── Dockerfile         # Application container
└── nginx.conf         # Nginx configuration
```

### Key Features

1. **Web Scraping**: Automated price extraction from NEPSE websites
2. **Data Validation**: Prevents duplicate entries for the same date
3. **Price History**: Tracks up to 100 days of price data
4. **Interactive Charts**: Real-time price visualization
5. **Responsive UI**: Works on desktop and mobile devices

## Environment Variables

Required:
- `DATABASE_URL`: PostgreSQL connection string
- `NODE_ENV`: Environment (development/production)

Optional:
- `REDIS_URL`: Redis connection string
- `PORT`: Application port (default: 4000)
- `HOSTNAME`: Bind hostname (default: 0.0.0.0)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the WTFPL License.
