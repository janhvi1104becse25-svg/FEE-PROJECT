# Skill Exchange — Java backend

Core Java 17+ (no framework, no external libraries). Uses the JDK's built-in `HttpServer`.

## Run

```
cd backend
run.bat        # Windows
./run.sh       # Mac / Linux
```

The API starts on `http://localhost:8080/api``````. Start the React app as usual (`npm run dev`).
If this server is not running, the React app falls back to its built-in mock data ("Demo mode" badge).

Options: `-Dport=8080 -DresponseDelay=8 -DdeclineRate=0.15` (seconds before the "teacher" replies, chance of declining).

## Endpoints

| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | Server status (used by the green "Java API online" badge) |
| GET | `/api/skills?q=&level=&type=&sort=&page=&size=` | Filter, sort and paginate skills with Streams |
| GET | `/api/matches?limit=4` | **Smart Match**: scores skills against what you want to learn |
| GET | `/api/requests` | Your sent exchange requests |
| POST | `/api/requests` | Create a request (400 validation, 409 duplicate) |
| DELETE | `/api/requests/{id}` | Cancel a request |
| GET | `/api/notifications?after=N` | Notifications newer than id N (React polls this every 4 s) |
| GET | `/api/suggest?q=des&limit=6` | **Type-ahead** suggestions (TreeMap prefix lookup) |
| POST | `/api/ratings` | Rate a teacher 1-5 stars after an accepted exchange; returns `newBadges` |
| GET | `/api/ratings?teacherId=2` | Ratings received by a teacher |
| GET | `/api/leaderboard?limit=5` | **Top teachers** ranked with a PriorityQueue |
| GET | `/api/badges` | All badges + which ones you have earned |

## Java concepts used (course map)

| Topic | Where |
|---|---|
| OOP (abstract class, inheritance, records) | `Person`, `Student`, `Skill`, `ExchangeRequest` |
| Strings / StringBuilder / regex | `Json.java` |
| Custom exceptions | `ApiException`, `ValidationException`, `DuplicateRequestException` |
| Collections | `Store.java`: `ArrayList`, `HashMap`, `Comparator` |
| Streams + lambdas | `Store.querySkills`, `MatchService.topMatches` |
| Enum with fields + lambdas, EnumSet | `Badge` (each badge carries its own unlock rule as a `Predicate`) |
| PriorityQueue (heap) | `Leaderboard` |
| TreeMap range lookup (`subMap`) | `SearchSuggester` |
| Multithreading | `ResponderService` (`ScheduledExecutorService`), `synchronized` methods in `Store`, 8-thread HTTP pool |
| File handling | `Store.save()/load()` writes `data/store.tsv` (try-with-resources) |
| JDBC (next step) | Replace the lists in `Store` with `PreparedStatement` queries; the rest stays the same |
