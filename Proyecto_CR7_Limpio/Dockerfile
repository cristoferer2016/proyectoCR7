# --- Fase 1: Compilación ---
FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Copiamos todo el contenido de tu carpeta
COPY . .

# Compilamos usando el comando Maven nativo de la imagen y saltamos los tests
RUN mvn package -DskipTests

# --- Fase 2: Imagen final ligera ---
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]