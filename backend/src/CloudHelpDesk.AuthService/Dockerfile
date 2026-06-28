FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["src/CloudHelpDesk.AuthService/CloudHelpDesk.AuthService.csproj", "src/CloudHelpDesk.AuthService/"]
COPY ["src/CloudHelpDesk.Shared/CloudHelpDesk.Shared.csproj", "src/CloudHelpDesk.Shared/"]
RUN dotnet restore "src/CloudHelpDesk.AuthService/CloudHelpDesk.AuthService.csproj"

COPY . .
RUN dotnet publish "src/CloudHelpDesk.AuthService/CloudHelpDesk.AuthService.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "CloudHelpDesk.AuthService.dll"]
