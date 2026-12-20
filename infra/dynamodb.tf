resource "aws_dynamodb_table" "reports" {
  name         = "report-generation-api-dev-reports"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "reportId"

  attribute {
    name = "reportId"
    type = "S"
  }
}

output "reports_table_name" {
  value = aws_dynamodb_table.reports_table.name
}