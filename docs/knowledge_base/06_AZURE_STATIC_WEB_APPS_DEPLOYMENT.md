# Azure Static Web Apps + Microsoft Entra ID (Multi-tenant) Setup Guide

This guide gives you a **CLI-first**, follow-along setup for:

- Hosting this app on **Azure Static Web Apps (SWA)**
- Using **Microsoft Entra ID** authentication
- Allowing users from **all organizational tenants** (multi-tenant)
- Showing users a clear option to **Sign in** or **Switch account**

> ✅ This guide assumes the frontend app is in `excalidraw-app` and build output is `build`.

---

## 0) Prerequisites

- Azure CLI installed and logged in
- Access to create resources in your Azure subscription
- Permissions to create Microsoft Entra app registrations
- Node.js + Yarn available locally (for manual build/deploy)

> This version of the guide is for **no backing repository** (manual deployments).

Useful checks:

```bash
az version
az account show --output table
```

---

## 1) Set environment variables

Run once in your terminal:

```bash
export RG="rg-excalidraw-swa"
export LOCATION="westeurope"
export SWA_NAME="excalidraw-swa-prod"
export APP_LOCATION="excalidraw-app"
export OUTPUT_LOCATION="build"
export ENTRA_APP_NAME="excalidraw-swa-auth"
```

> Replace placeholder values before running.

---

## 2) Create Azure resource group and Static Web App (Standard plan, no backing repo)

> **Important**: Custom identity provider configuration in SWA requires **Standard** plan.

```bash
az group create \
  --name "$RG" \
  --location "$LOCATION"

az staticwebapp create \
  --name "$SWA_NAME" \
  --resource-group "$RG" \
  --location "$LOCATION" \
  --sku Standard
```

This creates the SWA resource without source control integration.

Get your default SWA hostname:

```bash
export SWA_HOSTNAME=$(az staticwebapp show \
  --name "$SWA_NAME" \
  --resource-group "$RG" \
  --query defaultHostname -o tsv)

echo "$SWA_HOSTNAME"
```

---

## 3) Create a multi-tenant Entra app registration

Create app registration that accepts accounts from all Entra tenants:

```bash
export APP_ID=$(az ad app create \
  --display-name "$ENTRA_APP_NAME" \
  --sign-in-audience AzureADMultipleOrgs \
  --web-redirect-uris "https://$SWA_HOSTNAME/.auth/login/aad/callback" \
  --query appId -o tsv)

echo "$APP_ID"
```

Create client secret:

```bash
export APP_SECRET=$(az ad app credential reset \
  --id "$APP_ID" \
  --append \
  --display-name "swa-client-secret" \
  --years 1 \
  --query password -o tsv)
```

Validate app is multi-tenant:

```bash
az ad app show --id "$APP_ID" --query "{appId:appId,signInAudience:signInAudience}" -o yaml
```

Expected `signInAudience` value:

- `AzureADMultipleOrgs`

---

## 4) Add auth secrets to Static Web App settings

```bash
az staticwebapp appsettings set \
  --name "$SWA_NAME" \
  --resource-group "$RG" \
  --setting-names \
    AZURE_CLIENT_ID="$APP_ID" \
    AZURE_CLIENT_SECRET="$APP_SECRET"
```

Verify settings exist:

```bash
az staticwebapp appsettings list \
  --name "$SWA_NAME" \
  --resource-group "$RG" \
  --query "[?name=='AZURE_CLIENT_ID' || name=='AZURE_CLIENT_SECRET'].name" -o table
```

---

## 5) Add `staticwebapp.config.json` for auth and route protection

Create this file at:

- `public/staticwebapp.config.json`

Reason: this app is built with Vite and files under `public/` are copied into `build/`. Azure Static Web Apps requires `staticwebapp.config.json` to be present at the root of the deployed output.

Use this content:

```json
{
  "auth": {
    "identityProviders": {
      "azureActiveDirectory": {
        "registration": {
          "openIdIssuer": "https://login.microsoftonline.com/common/v2.0",
          "clientIdSettingName": "AZURE_CLIENT_ID",
          "clientSecretSettingName": "AZURE_CLIENT_SECRET"
        }
      }
    }
  },
  "routes": [
    {
      "route": "/login",
      "rewrite": "/login.html"
    },
    {
      "route": "/.auth/*",
      "allowedRoles": ["anonymous"]
    },
    {
      "route": "/switch-account",
      "redirect": "/.auth/logout?post_logout_redirect_uri=%2F.auth%2Flogin%2Faad%3Fpost_login_redirect_uri%3D%2F%26prompt%3Dselect_account",
      "statusCode": 302
    },
    {
      "route": "/*",
      "allowedRoles": ["authenticated"]
    }
  ],
  "responseOverrides": {
    "401": {
      "statusCode": 302,
      "redirect": "/.auth/login/aad?post_login_redirect_uri=%2F&prompt=select_account"
    }
  },
  "navigationFallback": {
    "rewrite": "/index.html"
  }
}
```

Why this works:

- `openIdIssuer` uses `common/v2.0` for multi-tenant token issuance
- `/.auth/*` is explicitly kept accessible to anonymous users
- all app routes require `authenticated`
- unauthenticated users are redirected straight to Entra sign-in
- `/switch-account` forces sign-out then sign-in, allowing account change

> Optional: if you prefer always showing Microsoft account picker on login, use `/.auth/login/aad?post_login_redirect_uri=.referrer&prompt=select_account` for your sign-in link.

Recommended for stability: use a fixed in-app target `post_login_redirect_uri=%2F` instead of `.referrer`.

---

## 6) Add a simple login screen with Sign in / Switch account options

Create:

- `public/login.html`

Example content:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sign in</title>
    <style>
      body { font-family: system-ui, sans-serif; margin: 2rem; }
      .actions { display: flex; gap: 1rem; margin-top: 1rem; }
      a { padding: 0.6rem 1rem; border: 1px solid #ddd; border-radius: 8px; text-decoration: none; }
    </style>
  </head>
  <body>
    <h1>Welcome</h1>
    <p>Please sign in with Microsoft Entra ID.</p>
    <div class="actions">
      <a href="/.auth/login/aad?post_login_redirect_uri=%2F&prompt=select_account">Sign in</a>
      <a href="/switch-account">Use another account</a>
    </div>
  </body>
</html>
```

---

## 7) Build and deploy manually (no backing repo)

```bash
export SWA_DEPLOYMENT_TOKEN=$(az staticwebapp secrets list \
  --name "$SWA_NAME" \
  --resource-group "$RG" \
  --query properties.apiKey -o tsv)

yarn build
npx -y @azure/static-web-apps-cli deploy ./excalidraw-app/build \
  --deployment-token "$SWA_DEPLOYMENT_TOKEN" \
  --env production
```

Repeat this step every time you want to publish changes.

> Optional later: if you want CI/CD, connect a repository with `az staticwebapp reconnect`.

---

## 8) If you use a custom domain, add redirect URIs for it

If your custom domain is `https://app.example.com`, add callback URI:

```bash
az ad app update \
  --id "$APP_ID" \
  --web-redirect-uris \
    "https://$SWA_HOSTNAME/.auth/login/aad/callback" \
    "https://app.example.com/.auth/login/aad/callback"
```

> Include **all** required redirect URIs every time you run `az ad app update --web-redirect-uris`.

---

## 9) Verification checklist (copy/paste)

### 9.1 Resource and plan

```bash
az staticwebapp show -n "$SWA_NAME" -g "$RG" --query "{name:name,hostname:defaultHostname,sku:sku.name}" -o yaml
```

Check:

- `sku: Standard`

### 9.2 Entra app configuration

```bash
az ad app show --id "$APP_ID" --query "{appId:appId,signInAudience:signInAudience,redirectUris:web.redirectUris}" -o yaml
```

Check:

- `signInAudience: AzureADMultipleOrgs`
- callback URL(s) present

### 9.3 SWA app settings

```bash
az staticwebapp appsettings list -n "$SWA_NAME" -g "$RG" --query "[].name" -o tsv | grep -E "AZURE_CLIENT_ID|AZURE_CLIENT_SECRET"
```

Check:

- both setting names are present

### 9.4 Ensure config file is in build output

Run from repo root:

```bash
cd excalidraw-app
yarn build
test -f build/staticwebapp.config.json && echo "OK: config included in build" || echo "Missing staticwebapp.config.json in build output"
```

### 9.5 Runtime auth endpoint check

```bash
curl -I "https://$SWA_HOSTNAME/.auth/login/aad"
```

Check:

- `302` redirect is returned

### 9.6 Login page check

```bash
curl -I "https://$SWA_HOSTNAME/login"
```

Check:

- `200` or `302` (depending on your response/routing flow)

---

## 10) Troubleshooting

### Rapid diagnosis for `/common/reprocess` loop

Run these checks in order:

```bash
# 1) Confirm deployed login page is latest version (should contain post_login_redirect_uri=%2F)
curl -sS https://<your-host>/login | grep -o "post_login_redirect_uri=[^"]*"

# 2) Confirm auth endpoint is reachable and not rewritten by SPA fallback
curl -I "https://<your-host>/.auth/login/aad"

# 3) Clear SWA auth session and retry
open "https://<your-host>/.auth/logout"
open "https://<your-host>/.auth/login/aad?post_login_redirect_uri=%2F&prompt=select_account"

# 4) After sign-in attempt, inspect auth state
curl -sS "https://<your-host>/.auth/me"
```

Expected:

- step 1 shows `%2F` target (not `.referrer`)
- step 2 returns `302`
- step 4 returns non-null `clientPrincipal`

- **401 loop back to login**
  - Ensure route `/.auth/*` is explicitly allowed for `anonymous`
  - Avoid `401 -> /login` as a global override, because it can cause a loop
  - Use `401 -> /.auth/login/aad?...` redirect instead
  - Confirm `AZURE_CLIENT_ID` and `AZURE_CLIENT_SECRET` are set on SWA
  - Confirm `openIdIssuer` is exactly `https://login.microsoftonline.com/common/v2.0`
  - Confirm callback URI matches `https://<host>/.auth/login/aad/callback`

- **AADSTS50011 (redirect URI mismatch)**
  - Add missing callback URIs in app registration

- **Users can’t switch account easily**
  - Use `/switch-account` link (logout + login chain)
  - In browser, test in private mode to bypass old SSO sessions

- **Stuck on `login.microsoftonline.com/common/reprocess` refreshing**
  - Clear cookies for both your SWA domain and `login.microsoftonline.com`
  - Test in a private/incognito window with extensions disabled
  - Use fixed login redirect (`post_login_redirect_uri=%2F`) instead of `.referrer`
  - Re-check Entra redirect URI includes exactly `https://<your-swa-host>/.auth/login/aad/callback`
  - If still looping, temporarily remove the entire `auth.identityProviders` block from `staticwebapp.config.json` and use SWA built-in Entra provider (`/.auth/login/aad`) to isolate custom provider issues
  - Also ensure Entra app registration has **Web** redirect URIs (not only SPA) for SWA callbacks

---

## Security notes

- Do not commit client secrets to source control.
- Rotate `AZURE_CLIENT_SECRET` on a schedule.
- Use shortest practical secret lifetime.

---

## References

- Azure Static Web Apps authentication/authorization:
  - https://learn.microsoft.com/azure/static-web-apps/authentication-authorization
- Custom auth providers in SWA:
  - https://learn.microsoft.com/azure/static-web-apps/authentication-custom
- SWA configuration (`staticwebapp.config.json`):
  - https://learn.microsoft.com/azure/static-web-apps/configuration
