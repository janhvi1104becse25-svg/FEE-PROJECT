package com.skillexchange;

public record Notification(int id, String text, String createdAt, int requestId, String status) {
    public String toJson() {
        return "{\"id\":" + id
            + ",\"text\":" + Json.str(text)
            + ",\"read\":false"
            + ",\"createdAt\":" + Json.str(createdAt)
            + ",\"requestId\":" + requestId
            + ",\"status\":" + Json.str(status) + "}";
    }
}
