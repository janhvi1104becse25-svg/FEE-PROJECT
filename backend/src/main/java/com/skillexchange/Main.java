package com.skillexchange;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.Instant;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.Executors;

/**
 * Skill Exchange backend, core Java only (JDK's built-in HttpServer).
 * Run:  see backend/README.md
 */
public final class Main {
    private static Store store;
    private static ResponderService responder;
    private static SearchSuggester suggester;
    private static final Instant STARTED = Instant.now();

    public static void main(String[] args) throws IOException {
        int port = Integer.parseInt(System.getProperty("port", System.getenv().getOrDefault("PORT", "8080")));
        int delay = Integer.parseInt(System.getProperty("responseDelay", System.getenv().getOrDefault("RESPONSE_DELAY_SEC", "8")));
        double decline = Double.parseDouble(System.getProperty("declineRate", System.getenv().getOrDefault("DECLINE_RATE", "0.15")));
        Path dataFile = Path.of(System.getProperty("dataFile", "data/store.tsv"));

        store = new Store(dataFile);
        responder = new ResponderService(store, delay, decline);
        suggester = new SearchSuggester(store.allSkills());
        store.pendingRequests().forEach(responder::schedule); // resume after a restart


        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api", Main::handle);
        server.setExecutor(Executors.newFixedThreadPool(8)); // one worker thread per concurrent request
        server.start();
        System.out.println("Skill Exchange API running on http://localhost:" + port + "/api  (teacher replies after " + delay + "s)");
    }

    // ------------------------------------------------------------------ routing
    private static void handle(HttpExchange ex) throws IOException {
        Headers h = ex.getResponseHeaders();
        h.add("Access-Control-Allow-Origin", "*"); // CORS: React runs on another port
        h.add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        h.add("Access-Control-Allow-Headers", "Content-Type");

        String method = ex.getRequestMethod();
        String path = ex.getRequestURI().getPath();
        Map<String, String> query = parseQuery(ex.getRequestURI().getRawQuery());

        try {
            if (method.equals("OPTIONS")) {
                ex.sendResponseHeaders(204, -1);
                ex.close();
                return;
            }
            String[] seg = path.replaceAll("^/api/?", "").split("/");
            String resource = seg.length > 0 ? seg[0] : "";

            if (method.equals("GET") && resource.equals("health")) {
                send(ex, 200, "{\"status\":\"ok\",\"service\":\"skill-exchange-java\",\"startedAt\":" + Json.str(STARTED.toString())
                    + ",\"javaVersion\":" + Json.str(System.getProperty("java.version")) + "}");
            } else if (method.equals("GET") && resource.equals("skills")) {
                int page = intParam(query, "page", 0);
                int size = intParam(query, "size", 6);
                Store.Page result = store.querySkills(query.get("q"), query.get("level"), query.get("type"), query.get("sort"), page, size);
                send(ex, 200, "{\"total\":" + result.total() + ",\"items\":"
                    + Json.array(result.items().stream().map(Skill::toJson).toList()) + "}");
            } else if (method.equals("GET") && resource.equals("matches")) {
                var matches = MatchService.topMatches(store, Store.CURRENT_USER_ID, intParam(query, "limit", 4));
                send(ex, 200, Json.array(matches.stream().map(MatchService.Match::toJson).toList()));
            } else if (method.equals("GET") && resource.equals("notifications")) {
                var list = store.notificationsAfter(intParam(query, "after", 0));
                send(ex, 200, Json.array(list.stream().map(Notification::toJson).toList()));
            } else if (method.equals("GET") && resource.equals("suggest")) {
                var found = suggester.suggest(query.get("q"), intParam(query, "limit", 6));
                send(ex, 200, Json.array(found.stream().map(SearchSuggester.Suggestion::toJson).toList()));
            } else if (method.equals("GET") && resource.equals("leaderboard")) {
                send(ex, 200, Leaderboard.topJson(store, intParam(query, "limit", 5)));
            } else if (method.equals("GET") && resource.equals("badges")) {
                send(ex, 200, Leaderboard.badgesJson(store, Store.CURRENT_USER_ID));
            } else if (resource.equals("ratings")) {
                handleRatings(ex, method, query);
            } else if (resource.equals("requests")) {
                handleRequests(ex, method, seg);
            } else {
                send(ex, 404, error("Not found: " + method + " " + path));
            }
        } catch (ApiException e) {
            send(ex, e.status(), error(e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            send(ex, 500, error("Internal server error"));
        }
    }

    private static void handleRatings(HttpExchange ex, String method, Map<String, String> query) throws IOException, ApiException {
        if (method.equals("GET")) {
            var list = query.containsKey("teacherId") ? store.ratingsFor(intParam(query, "teacherId", -1)) : store.ratings();
            send(ex, 200, Json.array(list.stream().map(Rating::toJson).toList()));
        } else if (method.equals("POST")) {
            Set<Badge> before = Leaderboard.badgesFor(store, Store.CURRENT_USER_ID);
            Rating created = store.addRating(Json.parseFlat(readBody(ex.getRequestBody())));
            Set<Badge> unlocked = EnumSet.copyOf(Leaderboard.badgesFor(store, Store.CURRENT_USER_ID));
            unlocked.removeAll(before); // badges earned just now
            send(ex, 201, "{\"rating\":" + created.toJson() + ",\"newBadges\":"
                + Json.array(unlocked.stream().map(b -> Json.str(b.label())).toList()) + "}");
        } else {
            throw new ApiException(405, "Method not allowed");
        }
    }

    private static void handleRequests(HttpExchange ex, String method, String[] seg) throws IOException, ApiException {
        if (method.equals("GET") && seg.length == 1) {
            send(ex, 200, Json.array(store.myRequests().stream().map(ExchangeRequest::toJson).toList()));
        } else if (method.equals("POST") && seg.length == 1) {
            String body = readBody(ex.getRequestBody());
            ExchangeRequest created = store.addRequest(Json.parseFlat(body));
            responder.schedule(created);
            send(ex, 201, created.toJson());
        } else if (method.equals("DELETE") && seg.length == 2) {
            int id;
            try {
                id = Integer.parseInt(seg[1]);
            } catch (NumberFormatException e) {
                throw new ValidationException("Request id must be a number");
            }
            store.cancelRequest(id);
            send(ex, 200, "{\"deleted\":" + id + "}");
        } else {
            throw new ApiException(405, "Method not allowed");
        }
    }

    // ------------------------------------------------------------------ helpers
    private static String error(String message) {
        return "{\"error\":" + Json.str(message) + "}";
    }

    private static void send(HttpExchange ex, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String readBody(InputStream in) throws IOException {
        return new String(in.readAllBytes(), StandardCharsets.UTF_8);
    }

    private static int intParam(Map<String, String> q, String key, int fallback) {
        try {
            return Integer.parseInt(q.getOrDefault(key, ""));
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static Map<String, String> parseQuery(String raw) {
        Map<String, String> out = new HashMap<>();
        if (raw == null || raw.isEmpty()) return out;
        for (String pair : raw.split("&")) {
            int i = pair.indexOf('=');
            String k = URLDecoder.decode(i < 0 ? pair : pair.substring(0, i), StandardCharsets.UTF_8);
            String v = i < 0 ? "" : URLDecoder.decode(pair.substring(i + 1), StandardCharsets.UTF_8);
            out.put(k, v);
        }
        return out;
    }
}
