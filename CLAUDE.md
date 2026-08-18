# CLAUDE.md - Guía del Proyecto: Control de Finanzas e Inversiones

## 1. Visión del Proyecto
Aplicación web bimoneda (ARS / USD) y multiusuario para la gestión de finanzas personales, seguimiento de ingresos/gastos, y evaluación de rendimiento de inversiones en tiempo real.

## 2. Tech Stack
- **Framework**: Next.js 14+ (App Router), React 18+, TypeScript.
- **Estilos**: Tailwind CSS.
- **Base de Datos**: Turso (SQLite serverless) vía `@libsql/client`. Sin RLS: la separación de datos por usuario se aplica en la capa de aplicación (siempre filtrar por `user_id`).
- **Autenticación**: Clerk (`@clerk/nextjs`) — componentes `<SignIn>`/`<SignUp>` con `routing="path"`, `clerkMiddleware()` protegiendo `/dashboard/*`, `<UserButton>`/`<SignInButton>` en la UI.
- **APIs Externas**:
  - DolarApi.com (`https://dolarapi.com/v1/dolares/bolsa`) para cotización del Dólar MEP.
  - Yahoo Finance API (`.BA`) para cotizaciones de CEDEARs, acciones y bonos.
  - CoinGecko API para criptomonedas.
- **Despliegue**: Netlify, vía `@netlify/plugin-nextjs` (soporte oficial para App Router) y `netlify.toml` en la raíz.

### Variables de entorno
- `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` — conexión a la base Turso.
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` — credenciales de Clerk.
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/signup` — rutas custom de auth.
- `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard` — a dónde volver tras iniciar/crear sesión.

## 3. Arquitectura del Proyecto
```text
my-finance-app/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── signup/
│   ├── api/
│   │   └── quotes/
│   │       └── route.ts          # API route con cache a 5 min para cotizaciones
│   ├── dashboard/
│   │   ├── page.tsx              # Resumen general y métricas clave
│   │   ├── transactions/         # Carga de ingresos y gastos
│   │   └── investments/          # Carga de activos y composición de FCI
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── FCIBreakdown.tsx          # Muestreo ponderado de fondos
│   ├── PortfolioOverview.tsx     # Tarjetas de patrimonio unificado ARS/USD
│   └── ui/                       # Componentes reutilizables
├── lib/
│   ├── turso.ts                  # Cliente @libsql/client (export const db)
│   ├── auth.ts                   # requireUserId(): userId de Clerk o redirect a /login
│   ├── db.ts                     # Lecturas tipadas (getTransactions, getInvestmentAssets, getFCICompositions)
│   └── utils.ts                  # Calculadoras de tasa de ahorro y conversión
├── types/
│   └── finance.ts                # Interfaces de TypeScript
├── turso/
│   └── schema.sql                # DDL de la base Turso/SQLite
├── netlify.toml                  # Config de build/publish y plugin @netlify/plugin-nextjs
```

## 4. Modelo de Datos (Turso / SQLite)
No hay tabla local de usuarios: el perfil (email, nombre) lo gestiona Clerk y se referencia por `user_id` (el id de usuario de Clerk, string tipo `user_2abc...`).

- `transactions`: Registro de movimientos (id, user_id, type ['income', 'expense'], amount, currency ['ARS', 'USD'], category, date, notes, created_at).
- `investment_assets`: Portafolio (id, user_id, ticker, name, asset_type ['stock', 'cedear', 'bond', 'fci', 'crypto', 'cash'], quantity, buy_price, buy_currency, buy_date, created_at).
- `fci_compositions`: Desglose manual de FCI (id, investment_asset_id, sub_asset_name, percentage, asset_class ['money_market', 'sovereign_bond', 'corporate_bond', 'equity', 'cash'], created_at).

**Seguridad sin RLS**: SQLite/Turso no tiene Row Level Security. Toda lectura y escritura debe filtrar explícitamente por `user_id` (obtenido con `requireUserId()` de `lib/auth.ts`) en `lib/db.ts` y en las server actions de `app/dashboard/**/actions.ts`. `fci_compositions` no tiene `user_id` propio: la propiedad se valida a través de `investment_asset_id` contra `investment_assets.user_id`.

## 5. Reglas de Negocio y Métricas
- **Unificación Patrimonial**: Todo activo o movimiento en ARS se debe poder convertir a USD al tipo de cambio Dólar MEP Venta obtenido de DolarApi.
- **Tasa de Ahorro**: `((Ingresos - Gastos) / Ingresos) * 100`. Mostrar alerta si es menor al 20%.
- **Ponderación de FCI**: Para cada FCI cargado, multiplicar el saldo total por los porcentajes de su composición interna para mostrar el desglose consolidado de la cartera.

## 6. Convenciones de Código
- Usar TypeScript estricto. Todas las entidades deben estar definidas en `types/finance.ts`.
- Preferir Server Components de Next.js por defecto. Usar `'use client'` solo cuando haya interactividad del usuario.
- Usar Tailwind CSS para todos los componentes de la interfaz.
- Acceso a datos con `@libsql/client` (`lib/turso.ts`); nunca hardcodear SQL sin parametrizar (usar siempre `args` en `db.execute`).
- Autenticación con los paquetes oficiales `@clerk/nextjs` (componentes) y `@clerk/nextjs/server` (`auth()`, `clerkMiddleware()`).
