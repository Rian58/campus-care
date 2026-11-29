# Product Requirements Document: CampusCare AI

## 1. Project Overview
**Name:** CampusCare AI
**Purpose:** A campus facility complaint management system designed to streamline the reporting, tracking, and resolution of facility issues across the university. The system leverages AI to automatically classify and prioritize incoming complaints.
**Target Users:** Students (Mahasiswa) reporting issues, Campus Administrators managing repairs, and System Developers overseeing the platform.

## 2. User Roles
The system supports three distinct user roles:
1. **Developer:** The highest-level system administrator, responsible for overseeing all users and creating Admin accounts.
2. **Admin:** Campus facility administrators responsible for managing complaints, categories, and student users.
3. **Mahasiswa (Student):** Campus students who report facility issues and track their complaint statuses.

## 3. Complete Feature List
- **Authentication:** Registration, login, and logout functionalities.
- **Complaint Management:** 
  - Creation of complaints with AI-powered automatic classification (category & priority).
  - Complaint tracking with a detailed status timeline.
- **Admin Management:**
  - Admin dashboard for complaint management, review, and verification.
  - Category CRUD (Create, Read, Update, Delete) operations.
- **User Management:**
  - Dedicated user management views for Admin and Developer roles.
- **Reporting:**
  - Statistics and analytics dashboard for tracking complaint resolution metrics.
- **Role-Based Access Control (RBAC):** Strict enforcement of permissions based on the 3 user roles.

## 4. Role-Based Access Control (RBAC) Rules
- **Mahasiswa:** 
  - Can register their own account.
  - Can create new complaints.
  - Can view and track only their own complaints.
- **Admin:** 
  - Can manage all complaints and update their statuses.
  - Can manage (CRUD) complaint categories.
  - Can manage student (Mahasiswa) accounts.
  - **Cannot** delete Developer accounts.
  - **Cannot** create new Admin accounts.
- **Developer:** 
  - Can manage all users in the system.
  - Can create new Admin accounts.
  - **Cannot** delete their own account.

## 5. Tech Stack
- **Backend:** Laravel 11
- **Frontend Bridge:** Inertia.js
- **Frontend Framework:** React 18
- **Styling:** Tailwind CSS
- **Database:** MySQL

## 6. AI Layer
The system integrates an AI layer featuring:
- **NLP Classification:** Natural Language Processing to automatically determine the appropriate category and priority of a complaint based on its description.
- **Keyword Fallback:** A robust fallback mechanism utilizing keyword matching if the NLP classification is unavailable or inconclusive.

## 7. Non-Functional Requirements
- **Responsive Design:** The interface must be fully functional and aesthetically pleasing across desktop, tablet, and mobile devices.
- **Security:** Ensure strict data protection, secure authentication, and robust RBAC enforcement.
- **Institutional Tone:** The UI and system copy should reflect an institutional, professional, and reliable tone appropriate for university operations.

## 8. Screen Inventory (19 Screens)
**Mahasiswa Screens:**
1. Registration Screen
2. Login Screen
3. Student Dashboard
4. Create New Complaint Screen
5. My Complaints List
6. Complaint Detail & Timeline View
7. Student Profile

**Admin Screens:**
8. Admin Dashboard / Analytics
9. All Complaints List
10. Complaint Verification & Detail View
11. Manage Categories List
12. Create/Edit Category
13. Manage Students List
14. Admin Profile

**Developer Screens:**
15. Developer Dashboard
16. Manage All Users List
17. Create New Admin Account
18. Edit User Profile
19. Developer Profile
