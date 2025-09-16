docker build -t konga-registry.igbimo.com/konga-stage/shq-authenticationservice -f ../Dockerfile.k8s ..
docker tag shq-authenticationservice gcr.io/konga-testing/shq-authenticationservice:latest
docker login -u oauth2accesstoken -p "$(gcloud auth application-default print-access-token)" https://gcr.io
gcloud docker -- push konga-registry.igbimo.com/konga-stage/shq-authenticationservice:latest
kubectl delete -f shq-authenticationservice.yaml
kubectl create -f shq-authenticationservice.yaml
