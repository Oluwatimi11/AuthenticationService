#!/bin/bash

# This script will start all the docker containers needed to provide our full service
# It assumes that docker is installed and usable on the particular host machine.

echo " ----- Logging in to Konga Docker Registry ----- "

yes | docker login -u konga -p '!K0n64|)0cK3r#' dockerhub.igbimo.com:443

echo " ----- Starting ALL Docker Containers -----"

docker-compose -p authenticationservice_ -f docker-compose.yml -f docker-compose.web_app.yml up -d

echo " ----- The Following Docker Containers Are Running -----"

# Just in case there are MANY other docker containers running, grep on the specific ones we have started via the
# docker-compose file. These names match those in the compose file (or they should).
docker ps | grep authenticationservice_redis
docker ps | grep authenticationservice_mariadb
docker ps | grep authenticationservice_statsd
docker ps | grep authenticationservice_web_app
