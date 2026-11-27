package com.skillexchange;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Ranks teachers. Score = 10 per skill taught + 5 per rating + 10 x average stars.
 * A PriorityQueue (heap) hands the people back best-first.
 */
public final class Leaderboard {
    private Leaderboard() {}

    public record Entry(Person person, int skillsTaught, int ratingCount, double avg, int score, Set<Badge> badges) {
        String toJson(int rank) {
            return "{\"rank\":" + rank
                + ",\"id\":" + person.id()
                + ",\"name\":" + Json.str(person.name())
                + ",\"branch\":" + Json.str(person.branch())
                + ",\"score\":" + score
                + ",\"avg\":" + String.format(java.util.Locale.ROOT, "%.1f", avg)
                + ",\"ratings\":" + ratingCount
                + ",\"skillsTaught\":" + skillsTaught
                + ",\"badges\":" + Json.array(badges.stream().map(b -> Json.str(b.name())).toList())
                + ",\"isMe\":" + (person.id() == Store.CURRENT_USER_ID) + "}";
        }
    }

    /** Build the numbers the badge rules need for one person. */
    public static Badge.Stats statsFor(Store store, int personId) {
        List<Rating> received = store.ratings().stream().filter(r -> r.teacherId() == personId).toList();
        double avg = received.stream().mapToInt(Rating::stars).average().orElse(0);
        int taught = (int) store.allSkills().stream().filter(s -> s.teacherId() == personId).count();
        int sent = 0, accepted = 0, given = 0;
        if (personId == Store.CURRENT_USER_ID) { // only the logged-in user has real activity
            List<ExchangeRequest> mine = store.myRequests();
            sent = mine.size();
            accepted = (int) mine.stream().filter(r -> r.status.equals("accepted")).count();
            given = (int) store.ratings().stream().filter(r -> r.requestId() > 0).count();
        }
        return new Badge.Stats(taught, received.size(), avg, sent, accepted, given);
    }

    public static Set<Badge> badgesFor(Store store, int personId) {
        return Badge.earnedSet(statsFor(store, personId));
    }

    public static String badgesJson(Store store, int personId) {
        Set<Badge> earned = badgesFor(store, personId);
        return Json.array(java.util.Arrays.stream(Badge.values()).map(b -> b.toJson(earned.contains(b))).toList());
    }

    public static String topJson(Store store, int limit) {
        PriorityQueue<Entry> heap = new PriorityQueue<>(
            Comparator.comparingInt(Entry::score).reversed().thenComparing(e -> e.person().name()));
        for (Person p : store.people()) {
            Badge.Stats s = statsFor(store, p.id());
            if (s.skillsTaught() == 0) continue; // only people who teach something
            int score = s.skillsTaught() * 10 + s.ratingCount() * 5 + (int) Math.round(s.avgRating() * 10);
            heap.add(new Entry(p, s.skillsTaught(), s.ratingCount(), s.avgRating(), score, Badge.earnedSet(s)));
        }
        List<String> rows = new ArrayList<>();
        int rank = 1;
        while (!heap.isEmpty() && rank <= limit) {
            rows.add(heap.poll().toJson(rank++));
        }
        return Json.array(rows);
    }
}
