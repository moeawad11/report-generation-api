data "archive_file" "health_zip" {
  type        = "zip"
  source_file = "${path.module}/../.artifacts/health.mjs"
  output_path = "${path.module}/../.artifacts/health.zip"
}

resource "aws_lambda_function" "lambda_func" {
  function_name    = "report-health-tf"
  filename         = data.archive_file.health_zip.output_path
  runtime          = "nodejs24.x"
  handler          = "health.handler"
  role             = aws_iam_role.lambda_execution.arn
  source_code_hash = data.archive_file.health_zip.output_base64sha256
}