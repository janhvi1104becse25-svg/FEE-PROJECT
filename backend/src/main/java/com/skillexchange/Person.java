package com.skillexchange;

import java.util.List;

/** Base class (OOP: abstraction + inheritance). */
public abstract class Person {
    protected final int id;
    protected final String name;
    protected final String branch;
    protected final List<String> teaches;
    protected final List<String> wants;

    protected Person(int id, String name, String branch, List<String> teaches, List<String> wants) {
        this.id = id;
        this.name = name;
        this.branch = branch;
        this.teaches = List.copyOf(teaches);
        this.wants = List.copyOf(wants);
    }

    public abstract String role();

    public int id() { return id; }
    public String name() { return name; }
    public String branch() { return branch; }
    public List<String> teaches() { return teaches; }
    public List<String> wants() { return wants; }
}
