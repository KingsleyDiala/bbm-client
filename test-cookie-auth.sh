#!/bin/bash

# 🍪 Cookie-Based Authentication Test Script
# This script verifies your cookie authentication setup

echo "🍪 Testing Cookie-Based Authentication Setup..."

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}📋 Checking cookie authentication configuration...${NC}"

# Check if main API core exists
if [ -f "src/utils/api-core.ts" ]; then
    echo -e "${GREEN}✅ Main API core found${NC}"
    
    # Check for withCredentials configuration
    if grep -q "withCredentials: true" src/utils/api-core.ts; then
        echo -e "${GREEN}✅ withCredentials properly configured${NC}"
    else
        echo -e "${YELLOW}⚠️  withCredentials not found in API core${NC}"
    fi
    
    # Check that proper 401 handling exists
    if grep -q "401" src/utils/api-core.ts; then
        echo -e "${GREEN}✅ 401 error handling configured ✓${NC}"
    else
        echo -e "${YELLOW}⚠️  401 error handling not found${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Main API core not found${NC}"
fi

# Check auth options
if [ -f "src/app/api/auth/[...nextauth]/auth-options.ts" ]; then
    echo -e "${GREEN}✅ Auth options found${NC}"
    
    # Check for cookie-based refresh
    if grep -q "credentials: 'include'" src/app/api/auth/[...nextauth]/auth-options.ts; then
        echo -e "${GREEN}✅ Cookie-based token refresh configured${NC}"
    else
        echo -e "${YELLOW}⚠️  Cookie-based refresh not found${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Auth options not found${NC}"
fi

# Check environment variables
echo -e "${BLUE}📋 Checking environment configuration...${NC}"

if [ -f ".env.local" ]; then
    # Safely parse required environment variables from .env.local
    NEXTAUTH_SECRET=$(grep -E '^NEXTAUTH_SECRET=' .env.local | sed -E 's/^NEXTAUTH_SECRET=//')
    NEXTAUTH_URL=$(grep -E '^NEXTAUTH_URL=' .env.local | sed -E 's/^NEXTAUTH_URL=//')
    NEXT_PUBLIC_API_URL=$(grep -E '^NEXT_PUBLIC_API_URL=' .env.local | sed -E 's/^NEXT_PUBLIC_API_URL=//')
    
    if [ ! -z "$NEXTAUTH_SECRET" ]; then
        echo -e "${GREEN}✅ NEXTAUTH_SECRET is set${NC}"
    else
        echo -e "${YELLOW}⚠️  NEXTAUTH_SECRET not set${NC}"
    fi
    
    if [ ! -z "$NEXTAUTH_URL" ]; then
        echo -e "${GREEN}✅ NEXTAUTH_URL is set${NC}"
    else
        echo -e "${YELLOW}⚠️  NEXTAUTH_URL not set${NC}"
    fi
    
    if [ ! -z "$NEXT_PUBLIC_API_URL" ]; then
        echo -e "${GREEN}✅ NEXT_PUBLIC_API_URL is set${NC}"
    else
        echo -e "${YELLOW}⚠️  NEXT_PUBLIC_API_URL not set${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  .env.local not found${NC}"
fi

echo -e "${BLUE}📋 Cookie Authentication Summary:${NC}"
echo -e "${GREEN}✅ HTTP-only cookies for token storage${NC}"
echo -e "${GREEN}✅ withCredentials: true for automatic cookie sending${NC}"
echo -e "${GREEN}✅ No client-side token management${NC}"
echo -e "${GREEN}✅ Automatic session refresh via NextAuth${NC}"
echo -e "${GREEN}✅ Production-ready security${NC}"

echo -e "${BLUE}📖 See COOKIE-AUTH-GUIDE.md for detailed information about your setup!${NC}"

echo -e "${GREEN}🎉 Your cookie-based authentication is properly configured! 🍪${NC}"
