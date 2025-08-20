#!/bin/bash

# 🔧 NextAuth Token Refresh Debug Script
# This script helps debug token refresh issues

echo "🔍 Debugging NextAuth Token Refresh Issues..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}📋 Step 1: Checking environment configuration...${NC}"

# Check environment variables
if [ -f ".env.local" ]; then
    # Safely load environment variables from .env.local (ignore lines that are not simple KEY=VALUE)
    while IFS='=' read -r key value; do
        # Skip lines that are comments or do not contain '='
        if [[ "$key" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] && [ -n "$value" ]; then
            export "$key=$value"
        fi
    done < <(grep -E '^[A-Za-z_][A-Za-z0-9_]*=' .env.local | grep -v '^#')
    echo -e "${GREEN}✅ .env.local found${NC}"
    
    if [ ! -z "$NEXT_PUBLIC_API_URL" ]; then
        echo -e "${GREEN}✅ NEXT_PUBLIC_API_URL: $NEXT_PUBLIC_API_URL${NC}"
    else
        echo -e "${RED}❌ NEXT_PUBLIC_API_URL is not set${NC}"
        echo -e "${YELLOW}   This is required for token refresh!${NC}"
    fi
    
    if [ ! -z "$NEXTAUTH_SECRET" ]; then
        echo -e "${GREEN}✅ NEXTAUTH_SECRET is set${NC}"
    else
        echo -e "${RED}❌ NEXTAUTH_SECRET is not set${NC}"
    fi
    
    if [ ! -z "$NEXTAUTH_URL" ]; then
        echo -e "${GREEN}✅ NEXTAUTH_URL: $NEXTAUTH_URL${NC}"
    else
        echo -e "${YELLOW}⚠️  NEXTAUTH_URL is not set${NC}"
    fi
else
    echo -e "${RED}❌ .env.local not found${NC}"
    echo -e "${YELLOW}   Create .env.local with required environment variables${NC}"
fi

echo -e "${BLUE}📋 Step 2: Testing backend connectivity...${NC}"

if [ ! -z "$NEXT_PUBLIC_API_URL" ]; then
    echo -e "${BLUE}🌐 Testing connection to: $NEXT_PUBLIC_API_URL${NC}"
    
    # Test basic connectivity
    if curl -s --connect-timeout 10 "$NEXT_PUBLIC_API_URL/health" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend is reachable${NC}"
    else
        echo -e "${RED}❌ Backend is not reachable${NC}"
        echo -e "${YELLOW}   Check if your API server is running${NC}"
        echo -e "${YELLOW}   Verify the NEXT_PUBLIC_API_URL is correct${NC}"
    fi
    
    # Test refresh token endpoint
    echo -e "${BLUE}🔍 Testing refresh token endpoint...${NC}"
    REFRESH_URL="$NEXT_PUBLIC_API_URL/accounts/refresh-token"
    
    RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 10 -X POST "$REFRESH_URL" -H "Content-Type: application/json" 2>/dev/null)
    
    if [ "$RESPONSE" = "401" ] || [ "$RESPONSE" = "400" ]; then
        echo -e "${GREEN}✅ Refresh endpoint exists (returned $RESPONSE - expected for no tokens)${NC}"
    elif [ "$RESPONSE" = "404" ]; then
        echo -e "${RED}❌ Refresh endpoint not found (404)${NC}"
        echo -e "${YELLOW}   Check if /accounts/refresh-token endpoint exists on your backend${NC}"
    elif [ "$RESPONSE" = "000" ]; then
        echo -e "${RED}❌ Cannot connect to backend${NC}"
        echo -e "${YELLOW}   Backend may be down or URL is incorrect${NC}"
    else
        echo -e "${YELLOW}⚠️  Unexpected response: $RESPONSE${NC}"
    fi
else
    echo -e "${RED}❌ Cannot test backend - NEXT_PUBLIC_API_URL not set${NC}"
fi

echo -e "${BLUE}📋 Step 3: Checking auth configuration...${NC}"

# Check if auth options file exists and has proper error handling
if [ -f "src/app/api/auth/[...nextauth]/auth-options.ts" ]; then
    echo -e "${GREEN}✅ Auth options file found${NC}"
    
    if grep -q "refreshAccessToken" src/app/api/auth/[...nextauth]/auth-options.ts; then
        echo -e "${GREEN}✅ Token refresh function exists${NC}"
    else
        echo -e "${RED}❌ Token refresh function not found${NC}"
    fi
    
    if grep -q "NEXT_PUBLIC_API_URL" src/app/api/auth/[...nextauth]/auth-options.ts; then
        echo -e "${GREEN}✅ Backend URL configuration found${NC}"
    else
        echo -e "${RED}❌ Backend URL not configured in auth options${NC}"
    fi
else
    echo -e "${RED}❌ Auth options file not found${NC}"
fi

echo -e "${BLUE}📋 Step 4: Common issues and solutions...${NC}"
echo -e "${YELLOW}Common causes of token refresh failures:${NC}"
echo -e "   1. Backend API is not running or not accessible"
echo -e "   2. NEXT_PUBLIC_API_URL is incorrect or not set"
echo -e "   3. /accounts/refresh-token endpoint doesn't exist"
echo -e "   4. CORS issues between frontend and backend"
echo -e "   5. Cookie configuration mismatch"
echo -e "   6. Backend refresh token implementation issues"

echo -e "${BLUE}📋 Step 5: Recommended fixes...${NC}"
echo -e "${GREEN}✅ Immediate actions:${NC}"
echo -e "   1. Verify your backend is running: curl $NEXT_PUBLIC_API_URL/health"
echo -e "   2. Check backend logs for refresh token errors"
echo -e "   3. Test refresh endpoint manually with valid tokens"
echo -e "   4. Ensure CORS allows cookies from your frontend domain"
echo -e "   5. Check browser Network tab for failed requests"

echo -e "${BLUE}🚀 Next steps:${NC}"
echo -e "   1. Start your development server: npm run dev"
echo -e "   2. Open browser dev tools (Network tab)"
echo -e "   3. Try to sign in and watch for refresh token requests"
echo -e "   4. Check console for detailed error messages"

echo -e "${GREEN}🎯 Debug complete! Check the above findings and fix any issues.${NC}"
