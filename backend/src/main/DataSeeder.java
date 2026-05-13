package com.learnflow.config;

import com.learnflow.model.*;
import com.learnflow.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired private UserRepository userRepo;
    @Autowired private CourseRepository courseRepo;
    @Autowired private LessonRepository lessonRepo;
    @Autowired private PasswordEncoder encoder;

    @Override
    public void run(String... args) {
        seedUsers();
        if (courseRepo.count() == 0) seedCourses();
    }

    private void seedUsers() {
        if (!userRepo.existsByEmail("student@demo.com")) {
            userRepo.save(User.builder()
                .name("Alex Johnson").email("student@demo.com")
                .password(encoder.encode("demo123")).role(User.Role.STUDENT).build());
        }
        if (!userRepo.existsByEmail("admin@demo.com")) {
            userRepo.save(User.builder()
                .name("Admin User").email("admin@demo.com")
                .password(encoder.encode("admin123")).role(User.Role.ADMIN).build());
        }
    }

    private void seedCourses() {
        // Course 1 - React
        Course react = courseRepo.save(Course.builder()
            .title("React from Zero to Hero").category("Frontend")
            .description("Master React hooks, state management, and build real-world applications from scratch.")
            .instructor("Sarah Mitchell").duration("12 hours").level("Beginner")
            .thumbnail("⚛️").enrolledCount(1240).rating(4.8).build());
        saveLessons(react, List.of(
            new String[]{"Introduction to React", "45 min"},
            new String[]{"Components & Props", "55 min"},
            new String[]{"State & Lifecycle", "60 min"},
            new String[]{"Hooks Deep Dive", "70 min"},
            new String[]{"Building a Project", "90 min"}
        ));

        // Course 2 - Java Spring Boot
        Course spring = courseRepo.save(Course.builder()
            .title("Java Spring Boot Mastery").category("Backend")
            .description("Build production-ready REST APIs with Spring Boot, JPA, and microservice patterns.")
            .instructor("Dr. Raj Patel").duration("18 hours").level("Intermediate")
            .thumbnail("☕").enrolledCount(980).rating(4.7).build());
        saveLessons(spring, List.of(
            new String[]{"Spring Boot Basics", "50 min"},
            new String[]{"REST API Design", "65 min"},
            new String[]{"JPA & Hibernate", "75 min"},
            new String[]{"Security & Auth", "80 min"},
            new String[]{"Microservices Intro", "60 min"},
            new String[]{"Deployment & Docker", "55 min"}
        ));

        // Course 3 - UI/UX Design
        Course design = courseRepo.save(Course.builder()
            .title("UI/UX Design Fundamentals").category("Design")
            .description("Learn design thinking, Figma, and craft beautiful interfaces that users love.")
            .instructor("Priya Sharma").duration("10 hours").level("Beginner")
            .thumbnail("🎨").enrolledCount(1850).rating(4.9).build());
        saveLessons(design, List.of(
            new String[]{"Design Principles", "40 min"},
            new String[]{"Color Theory", "50 min"},
            new String[]{"Typography", "45 min"},
            new String[]{"Figma Basics", "70 min"},
            new String[]{"Prototyping", "65 min"}
        ));

        // Course 4 - DSA
        Course dsa = courseRepo.save(Course.builder()
            .title("Data Structures & Algorithms").category("Computer Science")
            .description("Crack coding interviews with comprehensive DSA coverage in Java and Python.")
            .instructor("Prof. Liu Wei").duration("22 hours").level("Advanced")
            .thumbnail("🧮").enrolledCount(2100).rating(4.6).build());
        saveLessons(dsa, List.of(
            new String[]{"Arrays & Strings", "55 min"},
            new String[]{"Linked Lists", "60 min"},
            new String[]{"Trees & Graphs", "80 min"},
            new String[]{"Dynamic Programming", "90 min"},
            new String[]{"Sorting Algorithms", "70 min"},
            new String[]{"Practice Problems", "120 min"}
        ));

        // Course 5 - Python DS
        Course python = courseRepo.save(Course.builder()
            .title("Python for Data Science").category("Data Science")
            .description("Analyze data, build ML models, and visualize insights using Python and Pandas.")
            .instructor("Emma Walsh").duration("15 hours").level("Beginner")
            .thumbnail("🐍").enrolledCount(3200).rating(4.8).build());
        saveLessons(python, List.of(
            new String[]{"Python Refresher", "45 min"},
            new String[]{"NumPy & Pandas", "70 min"},
            new String[]{"Data Visualization", "60 min"},
            new String[]{"ML with scikit-learn", "80 min"}
        ));

        // Course 6 - DevOps
        Course devops = courseRepo.save(Course.builder()
            .title("DevOps & CI/CD Pipeline").category("DevOps")
            .description("Master Docker, Kubernetes, Jenkins, and automate your deployment pipeline.")
            .instructor("Marcus Torres").duration("20 hours").level("Intermediate")
            .thumbnail("🔧").enrolledCount(760).rating(4.5).build());
        saveLessons(devops, List.of(
            new String[]{"Linux Fundamentals", "55 min"},
            new String[]{"Docker & Containers", "75 min"},
            new String[]{"Kubernetes Basics", "85 min"},
            new String[]{"Jenkins CI/CD", "70 min"},
            new String[]{"Cloud Deployment", "65 min"}
        ));
    }

    private void saveLessons(Course course, List<String[]> data) {
        for (int i = 0; i < data.size(); i++) {
            lessonRepo.save(Lesson.builder()
                .title(data.get(i)[0]).duration(data.get(i)[1])
                .orderIndex(i).course(course).build());
        }
    }
}
