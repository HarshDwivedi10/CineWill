# CineWill

## Overview

CineWill is a full-stack movie ticket booking platform developed using **Spring Boot, Spring Security, Hibernate JPA, JWT, React, and MySQL**. It provides a secure and seamless movie booking experience with real-time seat selection, role-based access control, and RESTful APIs.

Unlike a standard movie booking application, CineWill introduces two advanced features:

* **Ticket Exchange** – Users can exchange an already booked ticket for another available seat without cancelling the entire booking.
* **Independent Ticket Cancellation** – In group bookings, users can cancel individual tickets instead of cancelling the complete reservation.

To ensure data integrity during high-demand booking scenarios, the application implements a **concurrency-safe seat locking mechanism**, preventing multiple users from reserving the same seat simultaneously.

---

# Features

### Authentication & Security

* User registration and login
* JWT-based authentication
* Spring Security integration
* Role-based authorization (Admin & User)
* Protected REST APIs

### Movie Booking

* Browse movies by city
* Filter theatres and show timings
* View real-time seat availability
* Book movie tickets
* Interactive seat selection

### Ticket Management

* Ticket Exchange
* Independent cancellation of tickets from group bookings
* Booking history management

### Concurrency Handling

* Seat locking mechanism
* Prevention of duplicate bookings during concurrent requests
* Transaction-safe booking operations

### Admin Features

* Manage movies
* Manage theatres
* Manage shows
* Manage seat availability

---

# Technology Stack

## Backend

* Java
* Spring Boot
* Spring Security
* Hibernate JPA
* JWT Authentication
* Maven

## Frontend

* React
* JavaScript
* HTML
* CSS

## Database

* MySQL

---

# Project Architecture

CineWill follows a **client-server architecture**, where the React frontend communicates with the Spring Boot backend through RESTful APIs.

Authentication and authorization are handled using **Spring Security and JWT**, while **Hibernate JPA** manages database persistence.

A concurrency-safe **seat locking strategy** ensures that once a user begins booking a seat, it is temporarily reserved, preventing race conditions and double bookings during concurrent booking attempts.

---

# Core Functionalities

### User

* Register and log in
* Browse movies by city
* View theatres and available shows
* Select seats
* Book movie tickets
* Exchange booked tickets
* Cancel individual tickets from group bookings
* View booking history

### Admin

* Manage movies
* Manage theatres
* Schedule shows
* Manage seat inventory

---

# Project Structure

```text
backend/
├── controllers/
├── services/
├── repositories/
├── entities/
├── security/
├── dto/
└── config/

frontend/
├── src/
├── components/
├── pages/
├── services/
└── assets/
```

---

# Getting Started

## Prerequisites

* Java 17+
* Maven
* Node.js & npm
* MySQL

## Backend

```bash
git clone https://github.com/<username>/CineWill.git

cd CineWill/backend

mvn clean install

mvn spring-boot:run
```

## Frontend

```bash
cd frontend

npm install

npm start
```

---

# Future Enhancements

* Online payment gateway integration
* Email notifications
* Movie ratings and reviews
* Personalized movie recommendations
* Admin analytics dashboard
* Booking reports
* QR-based ticket verification

---

# License

This project was developed for educational and learning purposes.
