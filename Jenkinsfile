pipeline {
    agent {
        label 'prod'
    }
    environment {
        AWS_ACCOUNT_ID = credentials('ACCOUNT_ID') 
        AWS_DEFAULT_REGION = "ap-south-1"
        IMAGE_REPO_NAME = "jh_venue_booking_backend"
        IMAGE_TAG = "prod"
        REPOSITORY_URI = "${AWS_ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com/${IMAGE_REPO_NAME}"
        IMAGE_NAME = "${REPOSITORY_URI}:${IMAGE_TAG}"
    }
    stages {
        stage('Logging into AWS ECR') {
            steps {
                script {
                    // Log into AWS ECR
                    sh """aws ecr get-login-password --region ${AWS_DEFAULT_REGION} | docker login --username AWS --password-stdin ${REPOSITORY_URI}"""
                }
            }
        }

        stage('Cloning Git') {
            steps {
                checkout([$class: 'GitSCM', branches: [[name: '*/master']], doGenerateSubmoduleConfigurations: false, extensions: [], submoduleCfg: [], userRemoteConfigs: [[credentialsId: 'f91df711-0cc3-4a4e-a3ef-afbb546a747a', url: 'https://kamalchouhanassrm@bitbucket.org/HostAssrm/jh_venue_booking_backend.git']]])
            }
        }

        // Create env file
        stage('Copy env file') {
            steps {
                withCredentials([file(credentialsId: 'JH_VENUE_BOOKING_BACKEND_ENV', variable: 'Secret_Env_File')]) {
                    sh "cp $Secret_Env_File $WORKSPACE"
                }
            }
        }

        // Docker image build
        stage('Building Docker Image') {
            steps {
                script {
                    sh "docker build -t ${IMAGE_REPO_NAME}:${IMAGE_TAG} ."
                 
                }
            }
        }

        // Push container to ECR
        stage('Pushing to ECR') {
            steps {
                script {
                    
                    sh """docker tag ${IMAGE_REPO_NAME}:${IMAGE_TAG} ${REPOSITORY_URI}:${IMAGE_TAG}"""

                    sh """docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_DEFAULT_REGION}.amazonaws.com/${IMAGE_REPO_NAME}:${IMAGE_TAG}"""
                }
            }
        }
        stage("Start Container") {
            steps {
                script {
                    sh """docker-compose up -d ${IMAGE_REPO_NAME} || { echo 'docker-compose failed'; exit 1; }"""
                }
            }
        }
        stage('Cleanup') {
            steps {
                script {
                    sh ' docker image prune -f '
                }
            }
        }
    }
}
