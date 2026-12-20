resource "aws_apigatewayv2_api" "api_gateway" {
  name          = "report-generation-dev-gateway"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "api_integration" {
  api_id                 = aws_apigatewayv2_api.api_gateway.id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  payload_format_version = "2.0"
  integration_uri        = aws_lambda_function.lambda_func.invoke_arn
}

resource "aws_apigatewayv2_integration" "reports_integration" {
  api_id                 = aws_apigatewayv2_api.api_gateway.id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  payload_format_version = "2.0"
  integration_uri        = aws_lambda_function.reports.invoke_arn
}

resource "aws_apigatewayv2_route" "api_route" {
  api_id    = aws_apigatewayv2_api.api_gateway.id
  route_key = "GET /health"
  target    = "integrations/${aws_apigatewayv2_integration.api_integration.id}"
}

resource "aws_apigatewayv2_route" "reports_post" {
  api_id    = aws_apigatewayv2_api.api_gateway.id
  route_key = "POST /reports"
  target    = "integrations/${aws_apigatewayv2_integration.reports_integration.id}"
}

resource "aws_apigatewayv2_route" "reports_get" {
  api_id    = aws_apigatewayv2_api.api_gateway.id
  route_key = "GET /reports/{id}"
  target    = "integrations/${aws_apigatewayv2_integration.reports_integration.id}"
}

resource "aws_apigatewayv2_stage" "api_stage" {
  api_id      = aws_apigatewayv2_api.api_gateway.id
  name        = "dev"
  auto_deploy = true
}


resource "aws_lambda_permission" "api_invoke" {
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.lambda_func.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.api_gateway.execution_arn}/*/GET/health"
}

resource "aws_lambda_permission" "reports_post_invoke" {
  statement_id  = "AllowApiGatewayPostReports"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.reports.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.api_gateway.execution_arn}/*/POST/reports"
}

resource "aws_lambda_permission" "reports_get_invoke" {
  statement_id  = "AllowApiGatewayGetReports"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.reports.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.api_gateway.execution_arn}/*/GET/reports/*"
}

output "health_url" {
  value = "${aws_apigatewayv2_stage.api_stage.invoke_url}/health"
}