# Configures Terraform and downloads the required plugins (AWS & Archive for zipping files)
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.0"
    }
  }
}

# Tells Terraform which AWS region to deploy all resources into
provider "aws" {
  region = var.aws_region
}
