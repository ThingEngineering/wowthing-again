FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /app
COPY Directory.Build.props ./
COPY apps/backend/Wowthing.Backend.csproj ./apps/backend/
COPY packages/csharp-lib/Wowthing.Lib.csproj ./packages/csharp-lib/

WORKDIR /app/apps/backend
RUN --mount=type=cache,id=nuget-backend,target=/root/.nuget/packages \
    dotnet restore

WORKDIR /app
COPY packages/csharp-lib/ ./packages/csharp-lib/
RUN --mount=type=cache,id=nuget-backend,target=/root/.nuget/packages \
    dotnet build packages/csharp-lib/Wowthing.Lib.csproj -c Release --no-restore

COPY apps/backend/ ./apps/backend/
WORKDIR /app/apps/backend
RUN --mount=type=cache,id=nuget-backend,target=/root/.nuget/packages \
    dotnet publish -c Release --no-restore --no-dependencies -o out


FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

#RUN apk add --no-cache icu-libs

WORKDIR /app
COPY --from=build /app/apps/backend/out ./

ENV ASPNETCORE_URLS="http://0:5000"
ENV DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=false
EXPOSE 5000
ENTRYPOINT ["dotnet", "Wowthing.Backend.dll"]
