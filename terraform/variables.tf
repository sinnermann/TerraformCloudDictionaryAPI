# Defines the AWS region so you only have to change it in one place if needed
variable "aws_region" {
  description = "The AWS region where resources will be created"
  type        = string
  default     = "us-east-1"
}

# Defines the DynamoDB table name so both DynamoDB and Lambda reference the exact same string
variable "table_name" {
  description = "Name of the DynamoDB table storing dictionary terms"
  type        = string
  default     = "CloudDictionary"
}
