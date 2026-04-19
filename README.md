# 📚 BookSwap - Student Book Exchange Portal

A simple MERN-style app (React + Node + PostgreSQL) built for CI/CD learning with Jenkins + Docker + ECR.

---

## 📁 Project Structure

```
book-exchange/
├── frontend/               # React app
│   ├── src/App.js
│   ├── public/index.html
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── backend/                # Node/Express API
│   ├── index.js
│   ├── Dockerfile
│   ├── .env
│   └── package.json
├── docker-compose.yml      # Local dev
└── Jenkinsfile             # CI/CD pipeline
```

---

## 🚀 Step 1: Run Locally (Test before CI/CD)

### Prerequisites
- Docker installed
- Docker Compose installed

```bash
# Clone or copy the project
cd book-exchange

# Run everything
docker-compose up --build

# Open browser
http://localhost
```

---

## ☁️ Step 2: Setup AWS ECR

### Create ECR Repositories

```bash
# Create frontend repo
aws ecr create-repository --repository-name bookexchange-frontend --region us-east-1

# Create backend repo
aws ecr create-repository --repository-name bookexchange-backend --region us-east-1
```

Note the repository URIs shown — you'll need them.

---

## 🔧 Step 3: Setup Jenkins

### Install Docker on Jenkins EC2

```bash
sudo apt update
sudo apt install -y docker.io
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```

### Install AWS CLI on Jenkins EC2

```bash
sudo apt install -y awscli
```

### Configure AWS credentials on Jenkins EC2

```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Region: us-east-1
```

---

## 📝 Step 4: Update Jenkinsfile

Open `Jenkinsfile` and replace:

```
AWS_ACCOUNT_ID = '<your-aws-account-id>'
AWS_REGION     = 'us-east-1'   # change if needed
```

Get your account ID:
```bash
aws sts get-caller-identity --query Account --output text
```

---

## 🔗 Step 5: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<your-username>/book-exchange.git
git push -u origin main
```

---

## ⚙️ Step 6: Create Jenkins Pipeline

1. Open Jenkins → `http://<jenkins-ec2-ip>:8080`
2. Click **New Item**
3. Name it `bookexchange-pipeline`
4. Select **Pipeline** → Click OK
5. Under **Pipeline**:
   - Definition: `Pipeline script from SCM`
   - SCM: `Git`
   - Repository URL: your GitHub repo URL
   - Branch: `*/main`
   - Script Path: `Jenkinsfile`
6. Click **Save**

---

## 🔔 Step 7: Setup GitHub Webhook (Auto trigger)

1. Go to your GitHub repo → **Settings → Webhooks → Add webhook**
2. Payload URL: `http://<jenkins-ec2-ip>:8080/github-webhook/`
3. Content type: `application/json`
4. Events: **Just the push event**
5. Click **Add webhook**

In Jenkins → your pipeline → **Configure**:
- Check ✅ **GitHub hook trigger for GITScm polling**

---

## ✅ Step 8: Test the Full Pipeline

```bash
# Make a small change
echo "# test" >> README.md
git add .
git commit -m "Test CI/CD trigger"
git push
```

Watch Jenkins automatically:
1. Pull your code
2. Build Docker images
3. Push to ECR
4. Deploy the app

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/books | Get all books |
| POST | /api/books | Add a new book |
| PUT | /api/books/:id | Update book status |
| DELETE | /api/books/:id | Delete a book |
| GET | /health | Health check |

---

## 🐳 Docker Commands (Useful)

```bash
# Build images manually
docker build -t bookexchange-frontend ./frontend
docker build -t bookexchange-backend ./backend

# Run with compose
docker-compose up -d

# Stop
docker-compose down

# View logs
docker-compose logs -f

# Check running containers
docker ps
```

---

## ⚠️ Common Issues

| Issue | Fix |
|-------|-----|
| Jenkins can't run docker | `sudo usermod -aG docker jenkins && sudo systemctl restart jenkins` |
| ECR login fails | Check AWS credentials with `aws sts get-caller-identity` |
| DB connection fails | Make sure DB_HOST=postgres (not localhost) in backend env |
| Port 80 not accessible | Add port 80 inbound rule in EC2 Security Group |
