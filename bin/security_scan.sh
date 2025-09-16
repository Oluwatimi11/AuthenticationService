#!/bin/bash
clear

echo " ----- Logging in to Konga Docker Registry ----- "
docker login -u konga -p '!K0n64|)0cK3r#' dockerhub.igbimo.com:443

echo " ----- Pulling Node Security Scan Docker Image ----- "
docker pull dockerhub.igbimo.com:443/repository/konga_store/node_security_scan:v1

echo " ----- Running Node Security Scan ----- "
docker run -v `pwd`:/src dockerhub.igbimo.com:443/repository/konga_store/node_security_scan:v1
