# Etapa 1: compilar
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Restaurar paquetes primero (aprovecha la caché de Docker)
COPY *.csproj ./
RUN dotnet restore

# Copiar el resto y publicar
COPY . .
RUN dotnet publish -c Release -o /app --no-restore

# Etapa 2: ejecutar
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .

EXPOSE 8080
ENTRYPOINT ["dotnet", "api.dll"]