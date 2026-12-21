# ---------- Build ----------
FROM maven:3.9-eclipse-temurin-11 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package && cp target/*.jar app.jar

# ---------- Run ----------
FROM eclipse-temurin:11-jre
WORKDIR /app
RUN useradd -r -u 1001 spring
COPY --from=build /app/app.jar app.jar
USER spring
EXPOSE 8080
# Cấu hình qua biến môi trường: SPRING_DATASOURCE_URL / _USERNAME / _PASSWORD, APP_JWT_SECRET, APP_CORS_ALLOWED_ORIGINS
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
