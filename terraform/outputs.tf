# Prints the complete URL you will use to test the API and connect to your React app
output "api_endpoint" {
  description = "Full URL for the get-definition endpoint"
  value       = "${aws_apigatewayv2_api.dictionary_api.api_endpoint}/get-definition"
}
