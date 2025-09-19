# Deployment Guide

This guide will walk you through the steps to push your food ordering application to GitHub and set up automatic deployment to GitHub Pages.

## Prerequisites
- A GitHub account
- Git installed on your machine

## Step 1: Create a New Repository on GitHub
1. Go to [GitHub](https://github.com) and log in to your account
2. Click on the '+' icon in the top-right corner and select 'New repository'
3. Give your repository a name (e.g., "food-ordering-app")
4. Choose visibility (Public or Private)
5. Do NOT initialize the repository with a README, .gitignore, or license
6. Click "Create repository"

## Step 2: Link Your Local Repository to GitHub
1. Copy the repository URL from GitHub (it will look like https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git)
2. Open a terminal in your project directory
3. Run the following command to add the remote repository:
   ```
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
   ```
   Replace `YOUR_USERNAME` and `YOUR_REPOSITORY_NAME` with your actual GitHub username and repository name

## Step 3: Push Your Code to GitHub
Run the following command to push your local repository to GitHub:
```
git push -u origin master
```

You may be prompted to enter your GitHub credentials or use a personal access token.

## Step 4: Enable GitHub Pages
1. Go to your repository on GitHub
2. Click on "Settings" in the top menu
3. Navigate to "Pages" in the left sidebar
4. Under "Source", select "GitHub Actions"
5. GitHub will automatically detect your workflow file

## Step 5: Monitor the Deployment
1. Go to the "Actions" tab in your repository
2. You should see a workflow run in progress
3. Wait for the workflow to complete (this may take a few minutes)
4. Once completed, your application will be deployed to GitHub Pages

## Step 6: Access Your Deployed Application
After successful deployment:
1. Go back to the "Settings" > "Pages" section of your repository
2. You'll see a URL where your application is deployed (it will look like https://YOUR_USERNAME.github.io/YOUR_REPOSITORY_NAME/)
3. Click on the URL to access your deployed food ordering application

## Notes
- The GitHub Actions workflow will automatically deploy new changes whenever you push to the `master` branch
- For a production-ready Spring Boot application, you might want to consider using a platform like Heroku, AWS, or Azure instead of GitHub Pages
- GitHub Pages is primarily designed for static websites, but this configuration will serve your frontend files

## Troubleshooting
- If the deployment fails, check the workflow logs in the "Actions" tab for error messages
- Ensure your repository URL is correct when setting up the remote
- Make sure you have the necessary permissions to push to the repository

For any issues, refer to the [GitHub Pages documentation](https://docs.github.com/en/pages) or the [GitHub Actions documentation](https://docs.github.com/en/actions).