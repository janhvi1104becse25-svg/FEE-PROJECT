package com.skillexchange;

public class ExchangeRequest {
    public final int id;
    public final int skillId;
    public final String skillName;
    public final int teacherId;
    public final String teacher;
    public final String offerSkill;
    public final String preferredSlot;
    public final String message;
    public final String sentAt;
    public volatile String status; // pending | accepted | declined
    public volatile int rating;    // 0 = not rated yet, else 1-5 stars

    public ExchangeRequest(int id, int skillId, String skillName, int teacherId, String teacher,
                           String offerSkill, String preferredSlot, String message,
                           String status, String sentAt) {
        this.id = id;
        this.skillId = skillId;
        this.skillName = skillName;
        this.teacherId = teacherId;
        this.teacher = teacher;
        this.offerSkill = offerSkill;
        this.preferredSlot = preferredSlot;
        this.message = message;
        this.status = status;
        this.sentAt = sentAt;
    }

    public String toJson() {
        return "{\"id\":" + id
            + ",\"skillId\":" + skillId
            + ",\"skillName\":" + Json.str(skillName)
            + ",\"teacherId\":" + teacherId
            + ",\"teacher\":" + Json.str(teacher)
            + ",\"offerSkill\":" + Json.str(offerSkill)
            + ",\"preferredSlot\":" + Json.str(preferredSlot)
            + ",\"message\":" + Json.str(message)
            + ",\"status\":" + Json.str(status)
            + ",\"rating\":" + rating
            + ",\"sentAt\":" + Json.str(sentAt) + "}";
    }
}
