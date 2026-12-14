# Cats vs Dogs DevOps (ETE)

Full steps are in the document 2547254_DevOps_ETE.docx. Run order:

1. Setup: `minikube start`, copy `mongo.env.example` to `mongo.env` and set your MongoDB URI.
2. Q1a: build/push `catsvsdogs`, apply `k8s/deployment.yaml` and `k8s/service.yaml`, scale, rolling update.
3. Q1b: ConfigMap, Secret, Job, CronJob, Helm chart in `helm/catsdogs-chart`.
4. Q2a: Jenkins (`jenkins/Dockerfile`, `Jenkinsfile`).
5. Q2b: kube-prometheus-stack with `monitoring/`.
6. Q3: `node-app/` and `.github/workflows/node-app.yml`.

Never commit `mongo.env` or `kubeconfig-jenkins` (both are in `.gitignore`).
