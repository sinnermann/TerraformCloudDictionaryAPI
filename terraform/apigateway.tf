# Creates an HTTP API Gateway to expose our Lambda function to the internet
resource "aws_apigatewayv2_api" "dictionary_api" {
  name          = "CloudDictionaryAPI"
  protocol_type = "HTTP"

  # Configures CORS so our React frontend (hosted on Amplify) is allowed to call this API
  cors_configuration {
    allow_origins = ["*"]
    allow_methods = ["GET", "OPTIONS"]
    allow_headers = ["*"]
  }
}

# Creates the default deployment stage and enables automatic updates
resource "aws_apigatewayv2_stage" "default_stage" {
  api_id      = aws_apigatewayv2_api.dictionary_api.id
  name        = "$default"
  auto_deploy = true
}

# Connects API Gateway to our Lambda function
resource "aws_apigatewayv2_integration" "lambda_integration" {
  api_id                 = aws_apigatewayv2_api.dictionary_api.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.fetch_definition.invoke_arn
  payload_format_version = "2.0"
}

# Creates the specific URL path: GET /get-definition
resource "aws_apigatewayv2_route" "get_definition_route" {
  api_id    = aws_apigatewayv2_api.dictionary_api.id
  route_key = "GET /get-definition"
  target    = "integrations/${aws_apigatewayv2_integration.lambda_integration.id}"
}

# Gives API Gateway explicit permission to trigger our Lambda function
resource "aws_lambda_permission" "api_gw_permission" {
  statement_id  = "AllowExecutionFromAPIGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.fetch_definition.function_name
  principal     = join(".", ["apigateway", "amazonaws", "com"])
  source_arn    = "${aws_apigatewayv2_api.dictionary_api.execution_arn}/*/*"
}

