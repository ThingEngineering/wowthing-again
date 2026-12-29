FROM node:22-alpine AS build-frontend

WORKDIR /app

COPY apps/frontend/package.json apps/frontend/package-lock.json ./apps/frontend/

WORKDIR /app/apps/frontend

RUN --mount=type=cache,id=npm-frontend,target=/root/.npm \
    npm i --no-audit --no-fund

COPY apps/frontend/ .

RUN npm run build


FROM mcr.microsoft.com/dotnet/sdk:10.0-alpine AS build-web

WORKDIR /app
COPY Directory.Build.props ./
COPY apps/web/Wowthing.Web.csproj ./apps/web/
COPY packages/csharp-lib/Wowthing.Lib.csproj ./packages/csharp-lib/

WORKDIR /app/apps/web
RUN --mount=type=cache,id=nuget-web,target=/root/.nuget/packages \
    dotnet restore

WORKDIR /app
COPY packages/csharp-lib/ ./packages/csharp-lib/
RUN --mount=type=cache,id=nuget-web,target=/root/.nuget/packages \
    dotnet build packages/csharp-lib/Wowthing.Lib.csproj -c Release --no-restore

COPY apps/web/ ./apps/web/
WORKDIR /app/apps/web
RUN --mount=type=cache,id=nuget-web,target=/root/.nuget/packages \
    dotnet publish -c Release --no-restore --no-dependencies -o out


FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine AS runtime

WORKDIR /app
COPY --from=build-web /app/apps/web/out ./
COPY --from=build-frontend /app/apps/frontend/dist/dist/ ./wwwroot/dist/
COPY --from=build-frontend /app/apps/frontend/dist/.vite/manifest.json ./wwwroot/dist/

ENV ASPNETCORE_URLS="http://0:5000"
EXPOSE 5000

ENTRYPOINT ["dotnet", "Wowthing.Web.dll"]
