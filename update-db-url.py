#!/usr/bin/env python3
import re

# Read current .env
with open('.env', 'r') as f:
    content = f.read()

# Update DATABASE_URL
new_url = 'DATABASE_URL="postgresql://posteds_user:Posteds@2026@localhost:5432/posteds?schema=public"'
content = re.sub(r'^DATABASE_URL=.*', new_url, content, flags=re.MULTILINE)

# Write back
with open('.env', 'w') as f:
    f.write(content)

print('✓ Database URL updated to local PostgreSQL')
