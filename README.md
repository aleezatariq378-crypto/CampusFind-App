# CampusFind – Lost \& Found Portal

## 1\. Project Overview

CampusFind is a web-based Lost and Found Portal developed for university students. It provides a centralized platform where students can report lost items, report found items, explore approved reports, and submit claims.

The main purpose of this project is to make the process of finding lost belongings easier and more organized within a university campus.

## 2\. Project Objectives

- Provide a platform to report lost and found items.
- Allow students to explore approved item reports.
- Allow users to submit claims for items.
- Provide an Admin Dashboard to manage reports and claims.
- Maintain separate reports and claims for each registered user.
- Store project data securely in a database.

## 3\. Technologies Used

| Technology | Purpose |
| --- | --- |
| HTML | Website structure |
| CSS | Website design and styling |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Server and API development |
| MongoDB | Database |
| Mongoose | Database management |
| JWT | User authentication |
| bcryptjs | Password hashing |

## 4\. Main Features

### User Features

- User Registration and Login
- Report Lost Items
- Report Found Items
- Explore Approved Items
- View My Reports
- Claim an Item
- View My Claims
- Logout

### Admin Features

- Admin Dashboard
- View Submitted Reports
- Approve Reports
- Reject Reports
- Manage Claims
- Update Item Status
- Delete Reports

### Item Status

- **Pending:** Report is waiting for admin review.
- **Approved:** Admin has accepted the report.
- **Rejected:** Admin has rejected the report.
- **Active:** Item has not yet been marked as reunited.
- **Reunited:** The item has been returned to its original owner.

## 5\. Database Structure

CampusFind uses MongoDB with three main collections:

1. **Users:** Stores registered user information.
2. **Items:** Stores lost and found item reports.
3. **Claims:** Stores claims submitted by users.

## 6\. Project Workflow

1. User registers and logs in.
2. User submits a Lost or Found report.
3. The report is stored in MongoDB.
4. Admin reviews the report.
5. Approved reports appear on the Explore Items page.
6. Another user can submit a claim.
7. Users can track their claims through My Claims.
8. The item can be marked as Reunited when returned to its owner.

## 7\. Installation and Setup

### Requirements

- Node.js
- npm
- MongoDB Atlas account
- Git

### Step 1: Clone the Repository

``` bash
git clone [YOUR_GITHUB_REPOSITORY_URL]
```

### Step 2: Open the Project Folder

``` bash
cd Campus-find
```

### Step 3: Install Dependencies

``` bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root directory.

Add the following variables:

``` env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the example values with your own credentials. Never upload your actual `.env` file to GitHub.

### Step 5: Start the Server

``` bash
node server.js
```

Open the local website in your browser:

``` text
http://localhost:3000
```

## 8\. Deployment

The application can be deployed using a hosting platform such as Render.

Deployment requires:

- Connecting the GitHub repository.
- Configuring the Node.js web service.
- Adding the required environment variables.
- Connecting the MongoDB Atlas database.
- Deploying the application.

## 9\. Security Features

- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected routes.
- Admin role authorization.
- Users cannot claim their own reports.
- Users can access their own reports and claims.

## 10\. Future Improvements

- Email notifications.
- Password recovery.
- Advanced search and filtering.
- Improved image upload functionality.
- Additional mobile-friendly features.

## 11\. Project Information

**Project Name:** CampusFind – Lost \& Found Portal

**Project Type:** Web Technologies University Project

**Backend:** Node.js and Express.js

**Database:** MongoDB

**Frontend:** HTML, CSS and JavaScript

---

**Developed as a University Web Technologies Project.**
