pipeline {
    agent any

    environment {
        AWS_REGION      = 'us-east-1'
        AWS_ACCOUNT_ID  = sh(script: 'aws sts get-caller-identity --query Account --output text', returnStdout: true).trim()
        ECR_REPO        = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
        FRONTEND_IMAGE  = "${ECR_REPO}/bookexchange-frontend"
        BACKEND_IMAGE   = "${ECR_REPO}/bookexchange-backend"
        IMAGE_TAG       = "${BUILD_NUMBER}"
    }

    stages {

        stage('Clone Repository') {
            steps {
                echo '📥 Cloning repository...'
                checkout scm
            }
        }

        stage('Build Docker Images') {
            steps {
                echo '🐳 Building Docker images...'
                sh """
                    docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} ./frontend
                    docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} ./backend
                """
            }
        }

        stage('Login to ECR') {
            steps {
                echo '🔐 Logging into AWS ECR...'
                sh """
                    aws ecr get-login-password --region ${AWS_REGION} | \
                    docker login --username AWS --password-stdin ${ECR_REPO}
                """
            }
        }

        stage('Push Images to ECR') {
            steps {
                echo '📤 Pushing images to ECR...'
                sh """
                    docker push ${FRONTEND_IMAGE}:${IMAGE_TAG}
                    docker push ${BACKEND_IMAGE}:${IMAGE_TAG}

                    # Also tag as latest
                    docker tag ${FRONTEND_IMAGE}:${IMAGE_TAG} ${FRONTEND_IMAGE}:latest
                    docker tag ${BACKEND_IMAGE}:${IMAGE_TAG} ${BACKEND_IMAGE}:latest

                    docker push ${FRONTEND_IMAGE}:latest
                    docker push ${BACKEND_IMAGE}:latest
                """
            }
        }

        stage('Deploy') {
            steps {
                echo '🚀 Deploying application...'
                sh """
                    # Update compose file with new image tags
                    export FRONTEND_IMAGE=${FRONTEND_IMAGE}:${IMAGE_TAG}
                    export BACKEND_IMAGE=${BACKEND_IMAGE}:${IMAGE_TAG}

                    docker-compose down
                    docker-compose up -d

                    echo '✅ Deployment complete!'
                """
            }
        }

        stage('Cleanup') {
            steps {
                echo '🧹 Cleaning up old images...'
                sh """
                    docker image prune -f
                """
            }
        }
    }

    post {
        success {
            echo '✅ Pipeline succeeded! App is live.'
        }
        failure {
            echo '❌ Pipeline failed! Check the logs.'
        }
    }
}