# Krushiyuga Farm Platform

A full-stack web platform for Krushiyuga Farm, featuring a User Website for ordering country chicken/eggs and an Admin Portal for management.

## Project Structure

- `client/`: User-facing website (Next.js)
- `admin/`: Admin dashboard (Next.js)
- `server/`: Backend API (Node.js + Express)

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (Atlas or Local)
- Firebase Project (for Auth)
- Cloudinary Account (for Image Uploads)
- Google Maps API Key

## Getting Started

### 1. Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment Variables:
   - Open `.env` file.
   - Update `MONGO_URI` with your MongoDB connection string.
   - Update Firebase and Cloudinary credentials.
4. Start the server:
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:5000`.

### 2. User Website (Client) Setup

1. Open a new terminal and navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment Variables:
   - Open `.env.local` file.
   - Add your Firebase Client SDK configuration.
4. Start the development server:
   ```bash
   npm run dev
   ```
   Website will run on `http://localhost:3000`.

### 3. Admin Portal Setup

1. Open a new terminal and navigate to the admin directory:
   ```bash
   cd admin
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   Admin Portal will run on `http://localhost:3001` (Next.js automatically assigns the next available port).

## Features

- **User Website**:
  - Browse Products (Eggs, Chicken)
  - Place Orders (Manual Address, GPS, Map URL)
  - Order History
  - Phone/Email Authentication

- **Admin Portal**:
  - Dashboard Overview
  - Product Management (Add/Edit/Delete)
  - Order Management (Update Status, View Location on Map)
  - Inventory Tracking
  - Push Notifications

## Tech Stack

- **Frontend**: Next.js 15 (App Router), Tailwind CSS, TypeScript
- **Backend**: Node.js, Express.js, Mongoose
- **Database**: MongoDB
- **Auth**: Firebase Authentication
