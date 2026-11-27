package com.skillexchange;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;

/**
 * Multithreading: a background thread pool plays the role of the "teacher".
 * A few seconds after a request is created it accepts (or occasionally declines)
 * it and a notification appears for the user.
 */
public final class ResponderService {
    private final Store store;
    private final int delaySeconds;
    private final double declineRate;
    private final ScheduledExecutorService pool = Executors.newScheduledThreadPool(2, r -> {
        Thread t = new Thread(r, "teacher-responder");
        t.setDaemon(true); // do not keep the JVM alive on shutdown
        return t;
    });

    public ResponderService(Store store, int delaySeconds, double declineRate) {
        this.store = store;
        this.delaySeconds = delaySeconds;
        this.declineRate = declineRate;
    }

    public void schedule(ExchangeRequest request) {
        pool.schedule(() -> {
            boolean accept = ThreadLocalRandom.current().nextDouble() >= declineRate;
            store.respond(request.id, accept);
            System.out.printf("[responder] %s %s request #%d (%s)%n",
                request.teacher, accept ? "accepted" : "declined", request.id, request.skillName);
        }, delaySeconds, TimeUnit.SECONDS);
    }
}
