# Food Ordering Application

A web-based food ordering application with a Spring Boot backend and a responsive frontend.

## Features
- Menu browsing with categories
- Add items to cart
- Shopping cart management
- Checkout functionality
- User authentication
- Responsive design

## Local Development

### Prerequisites
- Java 17 or newer
- Maven
- Node.js (for frontend development)

### Running the Application

1. Clone the repository
2. Navigate to the project directory
3. Run the Spring Boot application:
   ```
   mvn spring-boot:run
   ```
4. The application will be available at `http://localhost:8080`

## Deployment to GitHub Pages

This project is configured with GitHub Actions to automatically deploy to GitHub Pages when changes are pushed to the `master` branch.

### Steps to Deploy Your Application

1. Create a new repository on GitHub
2. Link your local repository to the GitHub repository:
   ```
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
   ```
3. Push your code to GitHub:
   ```
   git push -u origin master
   ```
4. Enable GitHub Pages in your repository settings:
   - Go to your repository on GitHub
   - Click on "Settings"
   - Navigate to "Pages" in the left sidebar
   - Under "Source", select "GitHub Actions"

The GitHub Actions workflow will automatically build and deploy your application to GitHub Pages whenever you push changes to the `master` branch.

## Note
This is a simplified deployment configuration. For a production-ready Spring Boot application, you might want to consider using a platform like Heroku, AWS, or Azure.