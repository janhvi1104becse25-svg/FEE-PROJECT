package com.skillexchange;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * All application data lives here (Collections Framework):
 *   ArrayList  -> skills, requests, notifications
 *   HashMap    -> id lookup of people
 * Every method that changes data is synchronized, so two threads (HTTP + responder)
 * can never corrupt the lists. Requests and notifications are saved to a text file
 * (File Handling) so they survive a server restart.
 */
public final class Store {
    public static final int CURRENT_USER_ID = 1; // "Aditi Sharma", the logged-in mock user
    public static final String NO_SWAP = "Nothing (just want to learn)";

    private final List<Skill> skills = new ArrayList<>();
    private final Map<Integer, Person> people = new HashMap<>();
    private final List<ExchangeRequest> requests = new ArrayList<>(); // newest first
    private final List<Notification> notifications = new ArrayList<>();
    private final List<Rating> ratings = new ArrayList<>();
    private int nextRatingId = 1;
    private int nextRequestId = 1;
    private int nextNotificationId = 1;
    private final Path file;

    public record Page(int total, List<Skill> items) {}

    public Store(Path file) {
        this.file = file;
        seed();
        load();
    }

    // ---------------------------------------------------------------- seed data
    private void seed() {
        people.put(1, new Student(1, "Aditi Sharma", "Computer Science", List.of("React.js", "UI Design"), List.of("Node.js", "MySQL")));
        people.put(2, new Student(2, "Rohan Verma", "Information Technology", List.of("Node.js", "Express.js", "Git & GitHub"), List.of("React.js")));
        people.put(3, new Student(3, "Simran Kaur", "Computer Science", List.of("MySQL", "Data Structures", "Engineering Mathematics"), List.of("UI Design")));
        people.put(4, new Student(4, "Karan Mehta", "Electronics", List.of("Python", "Machine Learning"), List.of("React.js")));
        people.put(5, new Student(5, "Priya Nair", "Computer Science", List.of("Figma Prototyping", "Public Speaking", "Resume Writing"), List.of("Node.js")));
        people.put(6, new Student(6, "Arjun Rao", "Mechanical", List.of("Video Editing", "AutoCAD Basics"), List.of("Python")));

        String[][] rows = {
            {"1", "React.js", "Frontend", "Technical", "Advanced", "1", "2026-10-20", "Build component-based UIs with hooks and routing."},
            {"2", "Node.js", "Backend", "Technical", "Intermediate", "2", "2026-10-18", "Server-side JavaScript, REST APIs and npm."},
            {"3", "Express.js", "Backend", "Technical", "Intermediate", "2", "2026-10-12", "Routing, middleware and building APIs with Express."},
            {"4", "MySQL", "Database", "Technical", "Beginner", "3", "2026-10-15", "Tables, joins and writing your first queries."},
            {"5", "Data Structures", "Programming", "Academic", "Advanced", "3", "2026-10-02", "Trees, graphs and problem solving for placements."},
            {"6", "Python", "Programming", "Technical", "Intermediate", "4", "2026-10-22", "Python fundamentals, scripting and libraries."},
            {"7", "Machine Learning", "AI / ML", "Technical", "Advanced", "4", "2026-09-28", "Supervised learning and model evaluation basics."},
            {"8", "UI Design", "Design", "Creative", "Intermediate", "1", "2026-10-10", "Layout, colour and typography for clean interfaces."},
            {"9", "Figma Prototyping", "Design", "Creative", "Beginner", "5", "2026-10-21", "Wireframes and clickable prototypes in Figma."},
            {"10", "Public Speaking", "Communication", "Soft Skill", "Intermediate", "5", "2026-09-20", "Confident presentations and handling Q&A."},
            {"11", "Video Editing", "Media", "Creative", "Beginner", "6", "2026-10-05", "Cutting, transitions and exporting for social media."},
            {"12", "AutoCAD Basics", "Engineering", "Academic", "Beginner", "6", "2026-09-15", "2D drafting commands and drawing setup."},
            {"13", "Resume Writing", "Career", "Soft Skill", "Beginner", "5", "2026-10-08", "ATS-friendly resumes and LinkedIn tips."},
            {"14", "Git & GitHub", "Tools", "Technical", "Beginner", "2", "2026-10-24", "Branches, pull requests and team workflows."},
            {"15", "Engineering Mathematics", "Mathematics", "Academic", "Advanced", "3", "2026-09-10", "Calculus and linear algebra exam prep."}
        };
        for (String[] r : rows) {
            int teacherId = Integer.parseInt(r[5]);
            skills.add(new Skill(Integer.parseInt(r[0]), r[1], r[2], r[3], r[4],
                teacherId, people.get(teacherId).name(), r[6], r[7]));
        }
        seedRatings();
    }

    /** Ratings from "past" exchanges so the leaderboard is alive on first run (requestId 0 = seed). */
    private void seedRatings() {
        Object[][] rows = {
            {2, "Node.js", 5, "Clear and patient, built a full API with me."}, {2, "Express.js", 5, "Great middleware explanation."},
            {2, "Git & GitHub", 4, "Helpful, a bit fast."}, {2, "Node.js", 5, "Best teacher for backend."},
            {3, "MySQL", 5, "Joins finally make sense!"}, {3, "Data Structures", 4, "Good practice problems."},
            {3, "MySQL", 5, "Very friendly."},
            {4, "Python", 4, "Solid basics."}, {4, "Machine Learning", 4, "Nice overview of models."},
            {5, "Figma Prototyping", 5, "Loved the prototype session."}, {5, "Public Speaking", 4, "Boosted my confidence."},
            {5, "Resume Writing", 4, "My resume looks pro now."}, {5, "Public Speaking", 5, "Amazing feedback."},
            {5, "Figma Prototyping", 5, "Super organised."},
            {6, "Video Editing", 3, "Okay, needed more examples."}, {6, "AutoCAD Basics", 4, "Practical tips."},
            {1, "React.js", 5, "Hooks explained really well."}, {1, "UI Design", 4, "Good eye for layout."}
        };
        String[] raters = {"Neha", "Vikram", "Isha", "Manav", "Tanya", "Dev"};
        int i = 0;
        for (Object[] r : rows) {
            int teacherId = (Integer) r[0];
            ratings.add(new Rating(nextRatingId++, 0, teacherId, (String) r[1], (Integer) r[2],
                (String) r[3], raters[i++ % raters.length], "2026-10-01T10:00:00Z"));
        }
    }

    // ------------------------------------------------------------------- reads
    public Person person(int id) {
        return people.get(id);
    }

    public synchronized List<Skill> allSkills() {
        return List.copyOf(skills);
    }

    /** Filter + sort + paginate with Streams and lambdas. page <= 0 means "everything". */
    public synchronized Page querySkills(String q, String level, String type, String sort, int page, int size) {
        String needle = q == null ? "" : q.trim().toLowerCase();
        Comparator<Skill> order = switch (sort == null ? "newest" : sort) {
            case "az" -> Comparator.comparing(Skill::name, String.CASE_INSENSITIVE_ORDER);
            case "za" -> Comparator.comparing(Skill::name, String.CASE_INSENSITIVE_ORDER).reversed();
            default -> Comparator.comparing(Skill::createdAt).reversed();
        };
        List<Skill> filtered = skills.stream()
            .filter(s -> needle.isEmpty() || (s.name() + " " + s.category() + " " + s.teacher()).toLowerCase().contains(needle))
            .filter(s -> level == null || level.isBlank() || level.equals("All") || s.level().equals(level))
            .filter(s -> type == null || type.isBlank() || type.equals("All") || s.type().equals(type))
            .sorted(order)
            .toList();
        if (page <= 0) return new Page(filtered.size(), filtered);
        int pageSize = Math.max(1, size);
        List<Skill> items = filtered.stream().skip((long) (page - 1) * pageSize).limit(pageSize).toList();
        return new Page(filtered.size(), items);
    }

    public synchronized List<Person> people() {
        return List.copyOf(people.values());
    }

    public synchronized List<Rating> ratings() {
        return List.copyOf(ratings);
    }

    public synchronized List<Rating> ratingsFor(int teacherId) {
        return ratings.stream().filter(r -> r.teacherId() == teacherId).toList();
    }

    public synchronized List<ExchangeRequest> myRequests() {
        return List.copyOf(requests);
    }

    public synchronized List<ExchangeRequest> pendingRequests() {
        return requests.stream().filter(r -> r.status.equals("pending")).toList();
    }

    public synchronized List<Notification> notificationsAfter(int afterId) {
        return notifications.stream().filter(n -> n.id() > afterId).toList();
    }

    // ------------------------------------------------------------------ writes
    public synchronized ExchangeRequest addRequest(Map<String, String> in) throws ApiException {
        int skillId;
        try {
            skillId = Integer.parseInt(in.getOrDefault("skillId", "").trim());
        } catch (NumberFormatException e) {
            throw new ValidationException("skillId is required and must be a number");
        }
        Optional<Skill> found = skills.stream().filter(s -> s.id() == skillId).findFirst();
        if (found.isEmpty()) throw new ApiException(404, "Skill not found");
        Skill skill = found.get();

        if (skill.teacherId() == CURRENT_USER_ID) throw new ValidationException("You cannot request your own skill");
        String offer = in.getOrDefault("offerSkill", "").trim();
        String slot = in.getOrDefault("preferredSlot", "").trim();
        String message = in.getOrDefault("message", "").trim();
        if (offer.isEmpty()) throw new ValidationException("Please choose what you can offer");
        if (slot.isEmpty()) throw new ValidationException("Preferred time is required");
        if (message.length() < 10 || message.length() > 300)
            throw new ValidationException("Message must be 10 to 300 characters");

        if (requests.stream().anyMatch(r -> r.skillId == skillId))
            throw new DuplicateRequestException("You have already requested this skill.");

        ExchangeRequest req = new ExchangeRequest(nextRequestId++, skill.id(), skill.name(),
            skill.teacherId(), skill.teacher(), offer, slot, message, "pending", Instant.now().toString());
        requests.add(0, req);
        save();
        return req;
    }

    /** The logged-in user rates the teacher of an accepted request (once per request). */
    public synchronized Rating addRating(Map<String, String> in) throws ApiException {
        int requestId, stars;
        try {
            requestId = Integer.parseInt(in.getOrDefault("requestId", "").trim());
            stars = Integer.parseInt(in.getOrDefault("stars", "").trim());
        } catch (NumberFormatException e) {
            throw new ValidationException("requestId and stars must be numbers");
        }
        if (stars < 1 || stars > 5) throw new ValidationException("Stars must be between 1 and 5");
        String comment = in.getOrDefault("comment", "").trim();
        if (comment.length() > 200) throw new ValidationException("Comment can be at most 200 characters");

        ExchangeRequest req = requests.stream().filter(r -> r.id == requestId).findFirst()
            .orElseThrow(() -> new ApiException(404, "Request not found"));
        if (!req.status.equals("accepted")) throw new ValidationException("You can rate a teacher only after they accept");
        if (req.rating > 0) throw new DuplicateRequestException("You have already rated this exchange.");

        Rating rating = new Rating(nextRatingId++, req.id, req.teacherId, req.skillName, stars, comment,
            people.get(CURRENT_USER_ID).name(), Instant.now().toString());
        ratings.add(rating);
        req.rating = stars;
        save();
        return rating;
    }

    public synchronized void cancelRequest(int id) throws ApiException {
        boolean removed = requests.removeIf(r -> r.id == id);
        if (!removed) throw new ApiException(404, "Request not found");
        save();
    }

    /** Called by the responder thread: the teacher accepts or declines. */
    public synchronized void respond(int requestId, boolean accept) {
        for (ExchangeRequest r : requests) {
            if (r.id == requestId && r.status.equals("pending")) {
                r.status = accept ? "accepted" : "declined";
                String text = r.teacher + (accept ? " accepted" : " declined")
                    + " your request for " + r.skillName
                    + (accept ? ". You can now plan a session!" : ".");
                notifications.add(new Notification(nextNotificationId++, text,
                    Instant.now().toString(), r.id, r.status));
                save();
                return;
            }
        }
    }

    // ------------------------------------------------------------ persistence
    private static String esc(String s) {
        return s.replace("\\", "\\\\").replace("\t", "\\t").replace("\n", "\\n").replace("\r", "");
    }

    private static String unesc(String s) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\' && i + 1 < s.length()) {
                char n = s.charAt(++i);
                sb.append(n == 't' ? '\t' : n == 'n' ? '\n' : n);
            } else sb.append(c);
        }
        return sb.toString();
    }

    private synchronized void save() {
        try {
            if (file.getParent() != null) Files.createDirectories(file.getParent());
            try (BufferedWriter w = Files.newBufferedWriter(file, StandardCharsets.UTF_8)) {
                for (ExchangeRequest r : requests) {
                    w.write(String.join("\t", "R", String.valueOf(r.id), String.valueOf(r.skillId), esc(r.skillName),
                        String.valueOf(r.teacherId), esc(r.teacher), esc(r.offerSkill), esc(r.preferredSlot),
                        esc(r.message), r.status, r.sentAt, String.valueOf(r.rating)));
                    w.newLine();
                }
                for (Rating t : ratings) {
                    if (t.requestId() == 0) continue; // seed ratings are rebuilt on start
                    w.write(String.join("\t", "T", String.valueOf(t.id()), String.valueOf(t.requestId()),
                        String.valueOf(t.teacherId()), esc(t.skillName()), String.valueOf(t.stars()),
                        esc(t.comment()), esc(t.raterName()), t.createdAt()));
                    w.newLine();
                }
                for (Notification n : notifications) {
                    w.write(String.join("\t", "N", String.valueOf(n.id()), esc(n.text()), n.createdAt(),
                        String.valueOf(n.requestId()), n.status()));
                    w.newLine();
                }
            }
        } catch (IOException e) {
            System.err.println("[store] could not save: " + e.getMessage());
        }
    }

    private void load() {
        if (!Files.exists(file)) return;
        try (BufferedReader br = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
            String line;
            while ((line = br.readLine()) != null) {
                String[] p = line.split("\t", -1);
                if (p[0].equals("R") && p.length >= 11) {
                    ExchangeRequest r = new ExchangeRequest(Integer.parseInt(p[1]), Integer.parseInt(p[2]), unesc(p[3]),
                        Integer.parseInt(p[4]), unesc(p[5]), unesc(p[6]), unesc(p[7]), unesc(p[8]), p[9], p[10]);
                    if (p.length >= 12) r.rating = Integer.parseInt(p[11]);
                    requests.add(r); // file is already newest-first
                    nextRequestId = Math.max(nextRequestId, r.id + 1);
                } else if (p[0].equals("T") && p.length >= 9) {
                    ratings.add(new Rating(nextRatingId++, Integer.parseInt(p[2]), Integer.parseInt(p[3]), unesc(p[4]),
                        Integer.parseInt(p[5]), unesc(p[6]), unesc(p[7]), p[8]));
                } else if (p[0].equals("N") && p.length >= 6) {
                    Notification n = new Notification(Integer.parseInt(p[1]), unesc(p[2]), p[3], Integer.parseInt(p[4]), p[5]);
                    notifications.add(n);
                    nextNotificationId = Math.max(nextNotificationId, n.id() + 1);
                }
            }
        } catch (IOException | RuntimeException e) {
            System.err.println("[store] could not read saved data, starting fresh: " + e.getMessage());
        }
    }
}
