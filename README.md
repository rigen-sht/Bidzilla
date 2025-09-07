# 🛒Bidzilla: Online Bidding

An **Bidzilla: Online Bidding** built with the **MERN stack (MongoDB, Express, React, Node.js)** that allows users to create auctions, upload images, and bid on products in real-time (WebSocket feature and Admin Dashboard coming soon).

This system supports secure login via **httpOnly cookies**, tracks device & location on login, and is structured with clean code using modern tools like **Redux Toolkit**, **React Router v7**, and **Cloudinary**.

## 📦 Tech Stack

### 🔹 Frontend

- React 19 (Vite + JSX)
- Tailwind CSS
- React Router v7+
- Axios
- TanStack Query (React Query)
- Redux Toolkit (for global state)

### 🔸 Backend

- Node.js + Express.js
- MongoDB + Mongoose
- Multer (image upload)
- JWT Authentication (with `httpOnly` cookies)
- Cloudinary (image hosting)
- Device, Browser, IP, and Geo-location logging

---

## 📁 Folder Structure

```
online-auction-system/
├── client/        # React frontend
└── server/        # Express backend
```

---

## ⚙️ Environment Variables

### 🔐 Backend `.env`

```env
PORT=3000
ORIGIN=http://localhost:5173
MONGO_URL=<your-mongodb-url>
JWT_SECRET=<your-jwt-secret>
JWT_EXPIRES_IN=1d
CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<cloud-key>
CLOUDINARY_API_SECRET=<cloud-secret>
CLOUDINARY_URL=<cloudinary-url>
RESEND_API_KEY=<resend-api-key>
```

### 🌐 Frontend `.env`

```env
VITE_API=http://localhost:3000
VITE_AUCTION_API=http://localhost:3000/auction
```

---

## 🚀 Getting Started

### 📥 1. Clone the Repository

```bash
git clone <your-repo-url>
cd online-auction-system
```

### 🛠️ 2. Setup Backend

```bash
cd server
npm install
cp .env.example .env  # or manually create .env
npm run dev
```

### 🌐 3. Setup Frontend

```bash
cd ../client
npm install
cp .env.example .env  # or manually create .env
npm run dev
```

## 👨‍🎓 Author

Developed by Krizan Vaidhya, Pranaya Chakradhar, Rigen Shrestha Built for educational, security-focused, and full-stack learning purposes.
