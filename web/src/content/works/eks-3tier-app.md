---
title: High-Performance 3-Tier Application on AWS EKS
banner: /works/covers/ad.jpg
year: 2024
role: Cloud & Kubernetes Architecture
tags: [AWS EKS, NGINX, Flask, Helm, ArgoCD, EBS]
link: https://github.com/Fardeen2812
---

Designed and deployed a production-grade, scalable 3-tier web architecture on **Amazon EKS** using **NGINX** as the ingress/reverse proxy and **Flask** microservices for the application tier.

### Key Highlights
- **Auto-Scaling**: Configured Horizontal Pod Autoscaling (HPA) on EKS to dynamically scale Flask replicas under CPU/memory load while optimizing cluster resource consumption.
- **GitOps Lifecycle**: Automated application packaging and declarative continuous delivery using **Helm** charts synced via **ArgoCD**.
- **Persistent Storage**: Provisioned stateful storage volumes backed by **AWS EBS** CSI drivers for reliable data persistence across pod restarts.
