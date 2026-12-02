# Creates the NoSQL database table to store cloud terms and definitions
resource "aws_dynamodb_table" "dictionary_table" {
  name           = var.table_name
  billing_mode   = "PROVISIONED" # Required to stay inside the Always Free Tier
  read_capacity  = 5             # Free tier includes up to 25 RCU/WCU
  write_capacity = 5
  hash_key       = "term" # Primary key used to look up definitions quickly

  # Defines the data type of our primary key ("S" = String)
  attribute {
    name = "term"
    type = "S"
  }
}

# --- Seed Data: Populates initial dictionary terms automatically ---

# Inserts the "ec2" definition into DynamoDB
resource "aws_dynamodb_table_item" "item_ec2" {
  table_name = aws_dynamodb_table.dictionary_table.name
  hash_key   = aws_dynamodb_table.dictionary_table.hash_key

  item = jsonencode({
    term         = { S = "ec2" }
    display_term = { S = "Amazon EC2" }
    definition   = { S = "Elastic Compute Cloud provides scalable virtual servers in the AWS cloud." }
  })
}

# Inserts the "s3" definition into DynamoDB
resource "aws_dynamodb_table_item" "item_s3" {
  table_name = aws_dynamodb_table.dictionary_table.name
  hash_key   = aws_dynamodb_table.dictionary_table.hash_key

  item = jsonencode({
    term         = { S = "s3" }
    display_term = { S = "Amazon S3" }
    definition   = { S = "Simple Storage Service is an object storage service offering industry-leading scalability and durability." }
  })
}

# Inserts the "lambda" definition into DynamoDB
resource "aws_dynamodb_table_item" "item_lambda" {
  table_name = aws_dynamodb_table.dictionary_table.name
  hash_key   = aws_dynamodb_table.dictionary_table.hash_key

  item = jsonencode({
    term         = { S = "lambda" }
    display_term = { S = "AWS Lambda" }
    definition   = { S = "A serverless compute service that lets you run code without provisioning or managing servers." }
  })
}
