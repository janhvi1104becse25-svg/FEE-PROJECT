package com.skillexchange;

import java.util.EnumSet;
import java.util.Set;
import java.util.function.Predicate;

/**
 * Achievement badges. An enum where every constant carries its own text and its
 * own unlock rule (a Predicate = a lambda). The frontend maps each key to an icon.
 */
public enum Badge {
    FIRST_STEP("First Step", "Send your first exchange request", s -> s.requestsSent() >= 1),
    LEARNER("Active Learner", "Get 2 requests accepted by teachers", s -> s.acceptedAsLearner() >= 2),
    REVIEWER("Reviewer", "Rate a teacher after an exchange", s -> s.ratingsGiven() >= 1),
    MENTOR("Mentor", "Teach 3 or more skills", s -> s.skillsTaught() >= 3),
    TOP_RATED("Top Rated", "Average rating of 4.5+ from at least 3 reviews",
        s -> s.ratingCount() >= 3 && s.avgRating() >= 4.5),
    CROWD_FAVOURITE("Crowd Favourite", "Receive 5 or more ratings", s -> s.ratingCount() >= 5);

    /** Everything the rules need to know about one person. */
    public record Stats(int skillsTaught, int ratingCount, double avgRating,
                        int requestsSent, int acceptedAsLearner, int ratingsGiven) {}

    private final String label;
    private final String description;
    private final Predicate<Stats> rule;

    Badge(String label, String description, Predicate<Stats> rule) {
        this.label = label;
        this.description = description;
        this.rule = rule;
    }

    public String label() { return label; }
    public String description() { return description; }
    public boolean earnedBy(Stats stats) { return rule.test(stats); }

    /** All badges a person has earned (EnumSet: fast, ordered like the enum). */
    public static Set<Badge> earnedSet(Stats stats) {
        Set<Badge> earned = EnumSet.noneOf(Badge.class);
        for (Badge b : values()) {
            if (b.earnedBy(stats)) earned.add(b);
        }
        return earned;
    }

    public String toJson(boolean earned) {
        return "{\"key\":" + Json.str(name())
            + ",\"label\":" + Json.str(label)
            + ",\"description\":" + Json.str(description)
            + ",\"earned\":" + earned + "}";
    }
}
