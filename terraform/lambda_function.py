import json
import os
import boto3

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table(os.environ['TABLE_NAME'])

def lambda_handler(event, context):
    # Extract the 'term' query parameter (e.g., /get-definition?term=EC2)
    query_params = event.get('queryStringParameters') or {}
    term = query_params.get('term', '').strip().lower()

    headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,OPTIONS"
    }

    if not term:
        return {
            "statusCode": 400,
            "headers": headers,
            "body": json.dumps({"error": "Please provide a 'term' query parameter."})
        }

    try:
        response = table.get_item(Key={'term': term})
        item = response.get('Item')

        if item:
            return {
                "statusCode": 200,
                "headers": headers,
                "body": json.dumps(item)
            }
        else:
            return {
                "statusCode": 404,
                "headers": headers,
                "body": json.dumps({"error": f"Definition for '{term}' not found."})
            }
    except Exception as e:
        return {
            "statusCode": 500,
            "headers": headers,
            "body": json.dumps({"error": str(e)})
        }
