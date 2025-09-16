#!/bin/bash

# This script will start a single "disposable" instance and connect the caller to it.
# The instance will link to all infrastructure, including the service containers (if it exists)
IMAGE_NAME="authenticationservice_web_app"

# Unfortunately, because we are mapping our current source code over the docker images source code, we will lose
# the node_modules. Run npm install locally before we try anything else. This will install the node modules and ensure
# that it is present on the container at run time.
npm set registry http://npm.igbimo.com:4873
npm install

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
ROOT="$(dirname "${SCRIPT_DIR}")"

# First check if our image has been built. If not, build it.
if [[ $(docker inspect --format='{{.RepoTags}}' ${IMAGE_NAME}) == "[${IMAGE_NAME}:latest]" ]]; then
    echo " ----- Web App Image Available for Use. -----"
else
    echo " ----- Web App Image Does Not Exist. Building Now. -----"
    docker build -t ${IMAGE_NAME} ${ROOT}
fi

echo " ----- Logging in to Konga Docker Registry ----- "
yes | docker login -u konga -p '!K0n64|)0cK3r#' dockerhub.igbimo.com:443

echo " ----- Starting Up Infrastructure Containers -----"
docker-compose -p authenticationservice_ up -d

echo " ----- Using .env File from [${ROOT}] -----"
echo " ----- Starting Disposable Docker Container -----"

# Now, depending on whether our services are running or not, link them into our disposable container.
# NB: This file is hardcoded based on settings in the composer files and the env file.
echo " ----- Run Web application Disposable Container -----"
docker run \
    -i \
    -t \
    -p 8080 \
    -p 5858 \
    -v ${ROOT}:/src \
    --env-file=${ROOT}/.env \
    --network=authenticationservice_main_network \
    ${IMAGE_NAME} \
    bash

echo " ----- EXITED from disposable container -----"
echo " ----- Removing Exited Containers. -----"

# Now grep through all containers and stop those that have been "exited". Only do that for our service.
docker ps -a | grep Exited | awk '{ print $1,$2 }' | \
grep ${IMAGE_NAME} |  awk '{print $1 }' | xargs -I {} docker rm {}
