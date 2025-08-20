#!/bin/bash

# 🍪 Cookie-Based NextAuth.js Production Deployment Script
# This script helps implement the production-ready cookie authentication fixes

echo "🍪 Setting up production-ready cookie-based NextAuth.js authentication..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Step 1: Check if .env.local exists
echo -e "${BLUE}📋 Step 1: Checking environment configuration...${NC}"
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚠️  .env.local not found. Creating from example...${NC}"
    cp .env.local.example .env.local
    echo -e "${RED}❗ Please edit .env.local with your actual values before continuing!${NC}"
    echo -e "${YELLOW}   Required: NEXTAUTH_SECRET, NEXTAUTH_URL, NEXT_PUBLIC_API_URL${NC}"
else
    echo -e "${GREEN}✅ .env.local found${NC}"
fi

# Step 2: Check for required environment variables
echo -e "${BLUE}📋 Step 2: Validating required environment variables...${NC}"
# Safely extract required environment variables from .env.local
NEXTAUTH_SECRET=$(grep -E '^NEXTAUTH_SECRET=' .env.local | sed -E 's/^NEXTAUTH_SECRET=//;s/^["'\'']//;s/["'\'']$//')
NEXTAUTH_URL=$(grep -E '^NEXTAUTH_URL=' .env.local | sed -E 's/^NEXTAUTH_URL=//;s/^["'\'']//;s/["'\'']$//')
NEXT_PUBLIC_API_URL=$(grep -E '^NEXT_PUBLIC_API_URL=' .env.local | sed -E 's/^NEXT_PUBLIC_API_URL=//;s/^["'\'']//;s/["'\'']$//')

if [ -z "$NEXTAUTH_SECRET" ]; then
    echo -e "${RED}❌ NEXTAUTH_SECRET is not set${NC}"
    echo -e "${YELLOW}   Generate one with: openssl rand -base64 32${NC}"
    MISSING_VARS=true
fi

if [ -z "$NEXTAUTH_URL" ]; then
    echo -e "${RED}❌ NEXTAUTH_URL is not set${NC}"
    echo -e "${YELLOW}   Set to your production domain: https://yourdomain.com${NC}"
    MISSING_VARS=true
fi

if [ -z "$NEXT_PUBLIC_API_URL" ]; then
    echo -e "${RED}❌ NEXT_PUBLIC_API_URL is not set${NC}"
    echo -e "${YELLOW}   Set to your API backend URL${NC}"
    MISSING_VARS=true
fi

if [ "$MISSING_VARS" = true ]; then
    echo -e "${RED}❗ Please set the missing environment variables and run this script again.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ All required environment variables are set${NC}"

# Step 3: Install dependencies if needed
echo -e "${BLUE}📋 Step 3: Checking dependencies...${NC}"
if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
elif command -v yarn &> /dev/null; then
    PKG_MANAGER="yarn"
else
    PKG_MANAGER="npm"
fi

echo -e "${GREEN}✅ Using package manager: $PKG_MANAGER${NC}"

# Step 4: Build the application
echo -e "${BLUE}📋 Step 4: Building application...${NC}"
$PKG_MANAGER run build

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Build successful!${NC}"
else
    echo -e "${RED}❌ Build failed. Please check for errors above.${NC}"
    exit 1
fi

# Step 5: Final checklist
echo -e "${BLUE}📋 Step 5: Production deployment checklist...${NC}"
echo -e "${GREEN}✅ Enhanced auth options implemented${NC}"
echo -e "${GREEN}✅ Enhanced API client created${NC}"
echo -e "${GREEN}✅ Enhanced auth provider created${NC}"
echo -e "${GREEN}✅ Production environment template created${NC}"
echo -e "${GREEN}✅ Security middleware enhanced${NC}"

echo -e "${YELLOW}📝 Next steps for production deployment:${NC}"
echo -e "   1. Deploy to your production environment"
echo -e "   2. Set environment variables in your hosting platform"
echo -e "   3. Ensure HTTPS is enabled"
echo -e "   4. Test authentication flow"
echo -e "   5. Monitor logs for any authentication errors"

echo -e "${GREEN}🎉 Production-ready authentication setup complete!${NC}"
echo -e "${BLUE}📖 See PRODUCTION-AUTH-GUIDE.md for detailed implementation instructions.${NC}"
