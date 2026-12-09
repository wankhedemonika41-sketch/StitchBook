# StitchBook – Order and Measurement Manager for Tailors

StitchBook is a web-based tailoring shop management application developed to simplify customer records, garment measurements, order management, staff assignments, and delivery tracking.

The application provides separate dashboards for shop owners and staff, helping tailoring businesses manage their daily operations through a single platform.

## Live Application

- **Frontend:** https://stitch-book-two.vercel.app/
- **Backend:** https://stitchbook-backend-qxgr.onrender.com
- **GitHub Repository:** https://github.com/wankhedemonika41-sketch/StitchBook
- **Database:** MongoDB Atlas

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- jsPDF
- QRCode

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- express-validator (installed; not currently integrated into application request validation)
- Multer
- Cloudinary

## Features Implemented

### 1. Authentication and Role-Based Access
- Separate login functionality for owners and staff.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Token verification through backend middleware.
- Role-based authorization for protected routes.
- Active account verification.
- Session-based token storage using browser sessionStorage.

### 2. Customer Management
- Add and manage customer records.
- Search customers.
- Maintain customer information for future orders.

### 3. Measurement Management
- Maintain measurements for different garment types.
- Support for Blouse, Kurta, and Shirt measurements.
- Save multiple measurement sets for customers.
- Maintain measurement history.
- Automatically populate the latest available measurements when creating an order.
- Preserve the measurement reference used when an order is created.

### 4. Order Management
- Create orders for registered customers.
- Select garment types.
- Automatically populate available customer measurements.
- Set delivery dates and order prices.
- Record advance payments.
- Assign orders to staff members.
- Track order progress.

### 5. Order Status Tracking

Orders follow these stages:

**Received → Cutting → Stitching → Ready → Delivered**

- Staff members can view their assigned orders.
- Staff can update the progress of assigned orders.
- Owners can monitor order progress.

### 6. PDF Order Slip and QR Code
- Generate downloadable PDF order slips.
- Include order and measurement details in the PDF.
- Generate QR codes for order tracking.
- Allow customers to access the public tracking page through the QR code.

### 7. Public Order Tracking
- Track orders using unique tracking tokens.
- Display the order code, garment type, current status, and relevant dates.
- Public tracking does not expose private customer contact information or payment details.

### 8. Fabric Image Upload
- Upload fabric images for orders.
- Store uploaded images using Cloudinary in production.
- Validate supported image formats and file size.

### 9. Delivery Calendar
- View scheduled deliveries.
- Identify upcoming and overdue orders.
- Navigate between calendar dates.

## Features Not Yet Implemented

- Payment and balance summary report.
- Integration of express-validator into application request validation.
- Additional features may be added in future versions.

## Project Structure

```text
StitchBook/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── pages/
│   │   │   ├── owner/
│   │   │   ├── staff/
│   │   │   └── tracking/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

*Note: `.env` files containing actual credentials are excluded from the repository. The `.env.example` files are templates for local configuration.*

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB connection string
- Cloudinary account for production image uploads
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/wankhedemonika41-sketch/StitchBook.git
cd StitchBook
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure the following variables:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend server:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will run at:

`http://localhost:5173`

## Demo Credentials

The following accounts are provided for application demonstration and evaluation:

| Role | Email | Password |
|---|---|---|
| Owner | owner@demo.com | Demo@123 |
| Staff | staff@demo.com | Demo@123 |

These credentials are intended only for the deployed demonstration application.

## Deployment

The application is deployed using the following services:

- **Frontend Hosting:** Vercel
- **Backend Hosting:** Render
- **Database:** MongoDB Atlas
- **Image Storage:** Cloudinary

### Deployment Configuration

**Frontend (Vercel)**

Environment variable:

```env
VITE_API_URL=https://stitchbook-backend-qxgr.onrender.com/api
```

**Backend (Render)**

Configure the following environment variables in the Render dashboard:

```env
NODE_ENV=production
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=https://stitch-book-two.vercel.app
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

The frontend communicates with the backend through the configured API URL. Sensitive environment variables are maintained in the hosting platforms rather than committed to GitHub.

## Security

- Passwords are hashed using bcryptjs before storage.
- Protected API endpoints require JWT authentication.
- JWT tokens have a defined expiration time.
- Middleware verifies user identity and account status.
- Role-based authorization restricts owner and staff operations.
- Public tracking uses unique tracking tokens.
- Public tracking responses exclude private customer and payment information.
- Sensitive environment variables are excluded from the repository.

## Assumptions and Notes

- Each customer can have multiple measurement records.
- New orders use the latest available customer measurements.
- Orders preserve the measurement reference used at the time of creation.
- Staff members are assigned to orders and can access their assigned work.
- Public tracking displays order progress without exposing private customer information.
- Payment and balance summary reporting is not included in the current version.

## Author

**Project Name:** StitchBook – Order and Measurement Manager for Tailors