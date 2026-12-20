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

data "archive_file" "reports_zip" {
  type        = "zip"
  source_file = "${path.module}/../.artifacts/reports.mjs"
  output_path = "${path.module}/../.artifacts/reports.zip"
}

resource "aws_lambda_function" "reports" {
  function_name    = "report-api-tf"
  filename         = data.archive_file.reports_zip.output_path
  runtime          = "nodejs24.x"
  handler          = "reports.handler"
  role             = aws_iam_role.reports_execution.arn
  source_code_hash = data.archive_file.reports_zip.output_base64sha256

  environment {
    variables = {
      REPORTS_TABLE_NAME = aws_dynamodb_table.reports.name
    }
  }
}