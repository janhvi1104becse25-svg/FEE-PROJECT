package com.skillexchange;

/** A 1-5 star rating a student gives a teacher after an accepted exchange. */
public record Rating(int id, int requestId, int teacherId, String skillName, int stars,
                     String comment, String raterName, String createdAt) {

    public String toJson() {
        return "{\"id\":" + id
            + ",\"requestId\":" + requestId
            + ",\"teacherId\":" + teacherId
            + ",\"skillName\":" + Json.str(skillName)
            + ",\"stars\":" + stars
            + ",\"comment\":" + Json.str(comment)
            + ",\"raterName\":" + Json.str(raterName)
            + ",\"createdAt\":" + Json.str(createdAt) + "}";
    }
}
