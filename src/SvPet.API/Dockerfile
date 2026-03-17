# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["src/SvPet.API/SvPet.API.csproj", "SvPet.API/"]
COPY ["src/SvPet.Application/SvPet.Application.csproj", "SvPet.Application/"]
COPY ["src/SvPet.Domain/SvPet.Domain.csproj", "SvPet.Domain/"]
COPY ["src/SvPet.Infrastructure/SvPet.Infrastructure.csproj", "SvPet.Infrastructure/"]

RUN dotnet restore "SvPet.API/SvPet.API.csproj"

COPY src/ .

RUN dotnet publish "SvPet.API/SvPet.API.csproj" \
    -c Release -o /app/publish \
    --no-restore

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:5000
ENV ASPNETCORE_ENVIRONMENT=Production

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1

ENTRYPOINT ["dotnet", "SvPet.API.dll"]
