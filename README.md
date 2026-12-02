# ☁️ AWS Serverless Cloud Dictionary

A full-stack, 100% serverless cloud dictionary web application built with **React (Vite)**, **Amazon API Gateway**, **AWS Lambda (Python 3.12)**, and **Amazon DynamoDB**, provisioned via modular **Terraform** Infrastructure as Code (IaC) and designed to run completely within the **AWS Free Tier**.

---

## 🏗️ Architecture Overview

```text
[ React Frontend (Vite) ]
          │  HTTPS GET /get-definition?term=ec2
          ▼
[ Amazon API Gateway (HTTP API) ]
          │  AWS_PROXY Integration
          ▼
[ AWS Lambda (Python 3.12) ] ──(IAM Least Privilege)──▶ [ Amazon DynamoDB ]
```

### AWS Services Used

- **AWS Amplify:** Hosts the React single-page application (SPA) with automated CI/CD from GitHub.
- **Amazon API Gateway (HTTP API):** Exposes a public RESTful `GET /get-definition` route with CORS configured.
- **AWS Lambda:** Runs serverless Python 3.12 logic using `boto3` to query definitions on demand.
- **Amazon DynamoDB:** NoSQL key-value store (`PROVISIONED` 5 RCU / 5 WCU) for low-latency lookups.
- **AWS IAM:** Enforces least-privilege permissions (`dynamodb:GetItem` + CloudWatch logging).

---

## 📂 Repository Structure

```text
aws-serverless-cloud-dictionary/
├── terraform/                 # Modular Infrastructure as Code (IaC)
│   ├── providers.tf           # Terraform & AWS provider configuration
│   ├── variables.tf           # Input variables (region, table name)
│   ├── dynamodb.tf            # DynamoDB table & initial seed items
│   ├── iam.tf                 # Lambda execution role & least-privilege policies
│   ├── lambda.tf              # ZIP packaging & Lambda function resource
│   ├── apigateway.tf          # HTTP API, routes, CORS & Lambda permissions
│   ├── outputs.tf             # Outputs live API Gateway endpoint URL
│   ├── lambda_function.py     # Python backend handler
│   └── dataset.json           # Sample dictionary dataset for CLI batch writes
├── frontend/                  # Modern dark-mode React UI (Vite)
│   ├── src/
│   │   ├── App.jsx            # Main UI with search, quick-select cards & history
│   │   ├── index.css          # Dark-mode styling & keyframe animations
│   │   └── main.jsx           # React entry point
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### 1. Deploy Backend Infrastructure with Terraform

```bash
cd terraform
terraform init
terraform apply -auto-approve
```

Copy the `api_endpoint` URL printed in the terminal outputs.

### 2. Run the React Frontend Locally

```bash
cd ../frontend
npm install
echo "VITE_API_URL=<YOUR_API_ENDPOINT_URL>" > .env
npm run dev
```

Open `http://localhost:5173` in your browser and search for **`ec2`**, **`s3`**, or **`lambda`**.

### 3. Clean Up AWS Resources

To avoid any ongoing resource usage, tear down all provisioned AWS infrastructure with one command:

```bash
cd ../terraform
terraform destroy -auto-approve
```

---

## 💡 Key Features

- **100% Serverless & Free Tier Friendly:** Zero always-on servers; scales to zero when idle.
- **Modular Terraform Design:** Separated by AWS service with inline comments for maintainability.
- **Polished Dark-Mode UI:** Features keyboard shortcut focus (`/`), one-click copy-to-clipboard, popular service quick-cards, and recent search history.

---

## 🛠️ Troubleshooting & Lessons Learned

During development on Windows (PowerShell), we encountered and resolved several real-world configuration issues:

1. **IAM Trust Policy Domain Corruption (`MalformedPolicyDocument: Invalid principal in policy`):**
   - _Issue:_ Copying raw `.amazonaws.com` service principals through certain web/chat interfaces stripped the `lambda.` prefix, causing AWS IAM to reject the policy with a `400` error.
   - _Fix:_ Constructed service principals dynamically in Terraform (`join(".", ["lambda", "amazonaws", "com"])` and `join(".", ["apigateway", "amazonaws", "com"])`) so string formatting remains intact regardless of copy-paste environment.

2. **PowerShell Script Execution Policy (`PSSecurityException: UnauthorizedAccess`):**
   - _Issue:_ Windows blocks `npm.ps1` by default under the `Restricted` execution policy.
   - _Fix:_ Enabled local script execution safely for the current user using `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`.

3. **UTF-8 BOM Breaking Vite Environment Variables (`Failed to connect to the API`):**
   - _Issue:_ PowerShell's `Out-File -Encoding utf8` prepends a hidden Byte Order Mark (BOM) to `.env`, preventing Vite from reading `VITE_API_URL` (`undefined`).
   - _Fix:_ Generated `.env` using `[System.IO.File]::WriteAllText("$PWD\.env", "VITE_API_URL=$url")` to write clean UTF-8 without a BOM.

4. **Seeding DynamoDB Without AWS CLI Installed:**
   - _Issue:_ Running `aws dynamodb batch-write-item` failed on a fresh machine without the AWS CLI configured in `PATH`.
   - _Fix:_ Added declarative `aws_dynamodb_table_item` resources in `dynamodb.tf` so Terraform automatically seeds and destroys sample records alongside the table.

5. **Vite Default CSS Overriding Custom Layout:**
   - _Issue:_ Vite's starter `index.css` forced centered flex alignment and tight `h1` line-height, causing heading text collisions.
   - _Fix:_ Replaced the starter stylesheet with a clean CSS reset and custom dark-mode styling.
