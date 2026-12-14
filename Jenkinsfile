pipeline {
  agent any

  triggers {
    pollSCM('* * * * *')   // check GitHub every minute, build when there is a new commit
  }

  environment {
    IMAGE = 'varunsinghbot/catsvsdogs'
    TAG   = "build-${BUILD_NUMBER}"
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Build') {
      steps {
        sh 'docker build --build-arg APP_VERSION=$TAG -t $IMAGE:$TAG catsvsdogs'
      }
    }

    stage('Test') {
      steps {
        sh 'docker run --rm $IMAGE:$TAG npm test'
      }
    }

    stage('Push') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub',
            usernameVariable: 'DH_USER', passwordVariable: 'DH_TOKEN')]) {
          sh '''
            echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin
            docker push $IMAGE:$TAG
          '''
        }
      }
    }

    stage('Deploy') {
      steps {
        withCredentials([file(credentialsId: 'kubeconfig', variable: 'KUBECONFIG')]) {
          sh '''
            kubectl set image deployment/catsdogs catsdogs=$IMAGE:$TAG
            kubectl rollout status deployment/catsdogs --timeout=180s
            kubectl get deployment catsdogs -o wide
            kubectl get pods -l app=catsdogs
          '''
        }
      }
    }
  }
}
