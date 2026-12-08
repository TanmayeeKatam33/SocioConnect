package com.socioconnect.matching;
import org.springframework.beans.factory.annotation.Value; import org.springframework.stereotype.Service;
@Service public class ClaudeMatchingService { @Value("${app.claude-api-key:}") private String apiKey; public int fallbackScore(String a,String b){if(a==null||b==null)return 50;var left=java.util.Set.of(a.toLowerCase().split(","));var right=java.util.Set.of(b.toLowerCase().split(","));long common=left.stream().filter(right::contains).count();return Math.min(95,55+(int)common*10);} /* Add Anthropic Messages API call here; never expose apiKey to React. */ }
