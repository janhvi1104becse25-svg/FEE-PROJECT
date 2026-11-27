package com.skillexchange;

import java.util.List;

public class Student extends Person {
    public Student(int id, String name, String branch, List<String> teaches, List<String> wants) {
        super(id, name, branch, teaches, wants);
    }

    @Override
    public String role() {
        return "student";
    }
}
