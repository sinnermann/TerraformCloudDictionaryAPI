# 1. IAM Execution Role
# Creates an identity that AWS Lambda will "wear" while running your code
resource "aws_iam_role" "lambda_exec_role" {
  name = "cloud_dictionary_lambda_role"

  # Trust Policy: Tells AWS that ONLY the Lambda service is allowed to use this role
  # Using join() prevents browsers from corrupting the .com domain during copy-paste
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = join(".", ["lambda", "amazonaws", "com"])
        }
      }
    ]
  })
}

# 2. CloudWatch Logging Permission
# Attaches AWS's built-in policy so Lambda can create log groups and print debug logs
resource "aws_iam_role_policy_attachment" "lambda_logs" {
  role       = aws_iam_role.lambda_exec_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# 3. DynamoDB Read Permission (Least Privilege)
# Grants Lambda permission ONLY to fetch items (GetItem) from our specific dictionary table
resource "aws_iam_role_policy" "dynamodb_read" {
  name = "dynamodb_read_policy"
  role = aws_iam_role.lambda_exec_role.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action   = ["dynamodb:GetItem"]
        Effect   = "Allow"
        Resource = aws_dynamodb_table.dictionary_table.arn
      }
    ]
  })
}
