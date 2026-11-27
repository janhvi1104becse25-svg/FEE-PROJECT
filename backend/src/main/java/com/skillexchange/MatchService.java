package com.skillexchange;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * "Smart Match": scores every skill other students teach against what the user
 * wants to learn / can teach, using Streams. Higher score = better match.
 *   +60  the skill is exactly something you want to learn
 *   +25  it is in the same category as something you want to learn
 *   +30  the teacher wants to learn something YOU teach (a fair swap!)
 */
public final class MatchService {
    private MatchService() {}

    public record Match(Skill skill, int score, List<String> reasons) {
        public String toJson() {
            return "{\"skillId\":" + skill.id()
                + ",\"name\":" + Json.str(skill.name())
                + ",\"category\":" + Json.str(skill.category())
                + ",\"level\":" + Json.str(skill.level())
                + ",\"teacherId\":" + skill.teacherId()
                + ",\"teacher\":" + Json.str(skill.teacher())
                + ",\"score\":" + score
                + ",\"reasons\":" + Json.array(reasons.stream().map(Json::str).toList()) + "}";
        }
    }

    public static List<Match> topMatches(Store store, int userId, int limit) {
        Person me = store.person(userId);
        List<Skill> catalog = store.allSkills();
        Set<Integer> alreadyRequested = store.myRequests().stream()
            .map(r -> r.skillId).collect(Collectors.toSet());

        Set<String> wantedLower = me.wants().stream().map(String::toLowerCase).collect(Collectors.toSet());
        Set<String> wantedCategories = catalog.stream()
            .filter(s -> wantedLower.contains(s.name().toLowerCase()))
            .map(Skill::category).collect(Collectors.toSet());
        Set<String> myTeachLower = me.teaches().stream().map(String::toLowerCase).collect(Collectors.toSet());

        return catalog.stream()
            .filter(s -> s.teacherId() != userId)
            .filter(s -> !alreadyRequested.contains(s.id()))
            .map(s -> score(store, s, wantedLower, wantedCategories, myTeachLower))
            .filter(m -> m.score() > 0)
            .sorted(Comparator.comparingInt(Match::score).reversed().thenComparing(m -> m.skill().name()))
            .limit(limit)
            .toList();
    }

    private static Match score(Store store, Skill s, Set<String> wanted, Set<String> wantedCategories, Set<String> myTeach) {
        int score = 0;
        List<String> reasons = new ArrayList<>();
        if (wanted.contains(s.name().toLowerCase())) {
            score += 60;
            reasons.add("You want to learn " + s.name());
        } else if (wantedCategories.contains(s.category())) {
            score += 25;
            reasons.add("Same area as a skill you want (" + s.category() + ")");
        }
        Person teacher = store.person(s.teacherId());
        String swap = teacher.wants().stream().filter(w -> myTeach.contains(w.toLowerCase())).findFirst().orElse(null);
        if (swap != null) {
            score += 30;
            reasons.add(teacher.name() + " wants to learn " + swap + " from you");
        }
        return new Match(s, Math.min(score, 100), reasons);
    }
}
