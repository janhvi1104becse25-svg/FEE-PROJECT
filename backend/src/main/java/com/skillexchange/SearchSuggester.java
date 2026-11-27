package com.skillexchange;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

/**
 * Type-ahead suggestions. All searchable words (skill names, categories, teacher
 * names) sit in a TreeMap, which keeps them sorted, so every word starting with
 * what you typed can be found quickly with subMap (a range lookup).
 */
public final class SearchSuggester {
    public record Suggestion(String text, String kind) {
        String toJson() {
            return "{\"text\":" + Json.str(text) + ",\"kind\":" + Json.str(kind) + "}";
        }
    }

    private final TreeMap<String, Suggestion> index = new TreeMap<>();

    public SearchSuggester(List<Skill> skills) {
        for (Skill s : skills) {
            add(s.name(), "Skill");
            add(s.category(), "Category");
            add(s.teacher(), "Teacher");
        }
    }

    private void add(String text, String kind) {
        index.putIfAbsent(text.toLowerCase(Locale.ROOT), new Suggestion(text, kind));
    }

    public List<Suggestion> suggest(String typed, int limit) {
        String q = typed == null ? "" : typed.trim().toLowerCase(Locale.ROOT);
        if (q.isEmpty()) return List.of();

        Map<String, Suggestion> out = new LinkedHashMap<>();
        // 1) whole-text prefix matches: "rea" -> "React.js"
        for (Map.Entry<String, Suggestion> e : index.subMap(q, true, q + Character.MAX_VALUE, true).entrySet()) {
            out.put(e.getKey(), e.getValue());
        }
        // 2) a later word starts with it: "design" -> "UI Design", "speak" -> "Public Speaking"
        for (Map.Entry<String, Suggestion> e : index.entrySet()) {
            if (out.containsKey(e.getKey())) continue;
            for (String word : e.getKey().split("[\\s/&.-]+")) {
                if (word.startsWith(q)) {
                    out.put(e.getKey(), e.getValue());
                    break;
                }
            }
        }
        return new ArrayList<>(out.values()).subList(0, Math.min(limit, out.size()));
    }
}
