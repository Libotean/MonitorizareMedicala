# etapa 1: compilarea (Maven + JDK), nu ajunge in imaginea finala
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
# intai doar pom.xml: dependentele raman in cache cat timp el nu se schimba
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src src
# testele au nevoie de baza de date si ruleaza in GitHub Actions
RUN mvn -B package -DskipTests

# etapa 2: rularea, doar cu JRE si jar-ul
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
# fara drepturi de root in container
USER nobody
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
