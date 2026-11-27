package com.skillexchange;

/** A skill that some student teaches. */
public record Skill(int id, String name, String category, String type, String level,
                    int teacherId, String teacher, String createdAt, String description) {

    public String toJson() {
        return "{\"id\":" + id
            + ",\"name\":" + Json.str(name)
            + ",\"category\":" + Json.str(category)
            + ",\"type\":" + Json.str(type)
            + ",\"level\":" + Json.str(level)
            + ",\"teacherId\":" + teacherId
            + ",\"teacher\":" + Json.str(teacher)
            + ",\"createdAt\":" + Json.str(createdAt)
            + ",\"description\":" + Json.str(description) + "}";
    }
}
