package com.socioconnect;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

@SpringBootApplication
public class SocioConnectApplication {

    public static void main(String[] args) {
        loadRootEnv();
        SpringApplication.run(SocioConnectApplication.class, args);
    }

    /**
     * Loads key=value pairs from .env (project root or parent directory) into JVM system
     * properties when not already provided by the OS environment. Values are never logged.
     */
    private static void loadRootEnv() {
        List<Path> candidates = List.of(Path.of(".env"), Path.of("..", ".env"));
        for (Path candidate : candidates) {
            if (!Files.isRegularFile(candidate)) {
                continue;
            }
            try {
                for (String rawLine : Files.readAllLines(candidate, StandardCharsets.UTF_8)) {
                    String line = rawLine.trim();
                    if (line.isEmpty() || line.startsWith("#")) {
                        continue;
                    }
                    if (line.startsWith("export ")) {
                        line = line.substring(7).trim();
                    }
                    int eq = line.indexOf('=');
                    if (eq <= 0) {
                        continue;
                    }
                    String key = line.substring(0, eq).trim();
                    String value = line.substring(eq + 1).trim();
                    if ((value.startsWith("\"") && value.endsWith("\""))
                            || (value.startsWith("'") && value.endsWith("'"))) {
                        if (value.length() >= 2) {
                            value = value.substring(1, value.length() - 1);
                        }
                    }
                    if (!key.isEmpty() && System.getenv(key) == null && System.getProperty(key) == null) {
                        System.setProperty(key, value);
                    }
                }
            } catch (IOException ignored) {
                // Fall back to standard Spring environment resolution.
            }
            break;
        }

        // Support Docker Compose variable names if DB_* aliases are omitted
        aliasIfAbsent("DB_USERNAME", "MYSQL_USER");
        aliasIfAbsent("DB_PASSWORD", "MYSQL_PASSWORD");
        aliasIfAbsent("MAIL_FROM", "MAIL_USERNAME");
    }

    private static void aliasIfAbsent(String targetKey, String sourceKey) {
        if (System.getenv(targetKey) != null || System.getProperty(targetKey) != null) {
            return;
        }
        String sourceVal = System.getenv(sourceKey);
        if (sourceVal == null) {
            sourceVal = System.getProperty(sourceKey);
        }
        if (sourceVal != null && !sourceVal.isBlank()) {
            System.setProperty(targetKey, sourceVal);
        }
    }
}
