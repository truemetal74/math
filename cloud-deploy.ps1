# Check if the first command-line parameter is provided
param(
    [Parameter(Position=0, Mandatory=$false)]
    [string]$serviceName,

    [Parameter(ValueFromRemainingArguments=$true)]
    [string[]]$remainingArgs
)

# Check for --no-wait flag
$noWait = $false
if ($remainingArgs -contains "--no-wait") {
    $noWait = $true
    $remainingArgs = $remainingArgs | Where-Object { $_ -ne "--no-wait" }
}

if (-not $serviceName -or $serviceName -eq "-h") {
    Write-Host @"
Usage: cloud-deploy.ps1 <service-name> [options]

Deploy or update a Cloud Run service for Math Practice app.

Arguments:
    service-name                 Name of the Cloud Run service to deploy. Required.

Options:
    --region <region>           GCP region for deployment.
                               Defaults to environment variable CLOUD_REGION or europe-west1
    --project-id <id>           GCP project ID. If not supplied, then env var PROJECT_ID
                               is used and if not set, then the default value wine-your-sign is used.
    --no-wait                   Skip user confirmation prompts for automated deployment.

Environment variables:
    CLOUD_REGION              Default region if not specified as argument
    PROJECT_ID                Default project ID if not specified as argument
"@
    exit 0
}

# Parse remaining arguments
$region = ""
$projectId = ""

for ($i = 0; $i -lt $remainingArgs.Count; $i++) {
    switch ($remainingArgs[$i]) {
        "--region" {
            $region = $remainingArgs[$i + 1]
            $i++
        }
        "--project-id" {
            $projectId = $remainingArgs[$i + 1]
            $i++
        }
    }
}

$projectId = if ($projectId) { $projectId } `
    elseif ([System.Environment]::GetEnvironmentVariable("PROJECT_ID")) { [System.Environment]::GetEnvironmentVariable("PROJECT_ID") } `
    else { "wine-your-sign" }

# Use the same project name as project ID for consistency
$projectName = "andriy-zhylenko"
$service_account = "deploy"
$service_account_full = "$service_account@$projectId.iam.gserviceaccount.com"

$region = if ($region) { $region } `
    elseif ([System.Environment]::GetEnvironmentVariable("CLOUD_REGION")) { [System.Environment]::GetEnvironmentVariable("CLOUD_REGION") } `
    else { "europe-west1" }

$repo_region = "europe"

$tag = $serviceName
$cloudRunServiceName = $serviceName

# Perform operations in the new directory
$currentDirectory = $PWD.Path
Write-Host "Current Directory: $currentDirectory"

gcloud config set project $projectId

gcloud auth configure-docker "$repo_region-docker.pkg.dev"

# Run npm build to ensure everything compiles before Docker build
Write-Output "Running pre-build checks..."
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Error "npm build failed. Please fix build errors before deploying."
    exit 1
}

Write-Output "Building Docker image from directory: $currentDirectory"
Set-Location $currentDirectory

# Build Docker image
docker build -t $tag --platform linux/amd64 .

# Use Artifact Registry in the specified region
$registryId = "gcf-artifacts"  # Default artifact registry name
$image = "${repo_region}-docker.pkg.dev/$projectId/$registryId/$tag"
docker tag $tag $image
docker push $image

# Base deployment arguments
$deployArgs = @(
    $cloudRunServiceName,
    "--image", $image,
    "--region", $region,
    "--port", "8080",
    "--cpu", "1",
    "--memory", "512Mi",
    "--concurrency", "100",
    "--timeout", "30",
    "--min-instances", "0",
    "--max-instances", "10",
    "--service-account", $service_account_full,
    "--allow-unauthenticated",
    "--ingress", "all",
    "--execution-environment", "gen2"
)

Write-Output "Will deploy/update $cloudRunServiceName in $region"
Write-Output "Project: $projectId"
Write-Output "Image: $image"
Write-Output ""

if (-not $noWait) {
    Write-Output "Press enter to continue..."
    $response = Read-Host
}

gcloud run deploy @deployArgs

Write-Output ""
Write-Output "Deployment complete!"
