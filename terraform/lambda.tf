# Automatically packages lambda_function.py into a .zip file before uploading to AWS
data "archive_file" "lambda_zip" {
  type        = "zip"
  source_file = "${path.module}/lambda_function.py"
  output_path = "${path.module}/lambda_function.zip"
}

# Creates the Lambda function that runs our Python lookup code
resource "aws_lambda_function" "fetch_definition" {
  filename         = data.archive_file.lambda_zip.output_path
  function_name    = "FetchDefinitionFunction"
  role             = aws_iam_role.lambda_exec_role.arn
  handler          = "lambda_function.lambda_handler" # file_name.function_name
  runtime          = "python3.12"
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256 # Triggers redeploy if code changes

  # Passes the DynamoDB table name into Python as an environment variable
  environment {
    variables = {
      TABLE_NAME = aws_dynamodb_table.dictionary_table.name
    }
  }
}
