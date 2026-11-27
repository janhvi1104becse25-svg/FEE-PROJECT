# Java backend: file-by-file guide

Each entry: what the file does, what breaks without it, and the Java topics it uses.
Frontend talks to it through `src/services/mockService.js` (axios first, mock data as fallback).

| File | What it does | Without it | Topics |
|---|---|---|---|
| Person | Abstract base for people (name, branch, teaches, wants) | No common type for students | abstract class, encapsulation |
| Student | Concrete person, role() = "student" | Nothing to instantiate | inheritance, overriding |
| Skill | Immutable skill data + toJson | No skill catalog | record |
| ExchangeRequest | One request: status, rating | Request Exchange has nothing to save | class, volatile |
| Notification | Message with increasing id | No live toasts / badge | record |
| Rating | One 1-5 star review | No ratings | record |
| Badge | 6 achievements, each with an unlock rule | No badges | enum, Predicate lambda, EnumSet |
| ApiException / ValidationException / DuplicateRequestException | Errors carrying an HTTP status | Errors become 500s | checked exceptions, inheritance |
| Json | Build/parse JSON by hand | No API responses | String, StringBuilder, regex |
| Store | All data, filter/sort/paginate, save/load file | No data, no persistence | collections, streams, synchronized, file I/O |
| MatchService | Smart Match scoring | No Dashboard matches | streams, Comparator, Set |
| Leaderboard | Ranks teachers, computes badge stats | No Top Teachers | PriorityQueue, streams |
| SearchSuggester | Type-ahead suggestions | No dropdown suggestions | TreeMap.subMap |
| ResponderService | Teacher auto-replies after a delay | Requests stay pending forever | ScheduledExecutorService |
| Main | HTTP server + routing + CORS | Nothing runs | HttpServer, thread pool |
