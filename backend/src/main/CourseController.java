package com.learnflow.controller;

import com.learnflow.model.*;
import com.learnflow.repository.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    @Autowired private CourseRepository courseRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private LessonRepository lessonRepo;
    @Autowired private LessonProgressRepository progressRepo;

    // ---- Inline DTOs ----

    @Getter @Setter @NoArgsConstructor
    static class CourseRequest {
        @NotBlank String title;
        String description, instructor, category, level, duration, thumbnail;
        List<LessonReq> lessons;
    }

    @Getter @Setter @NoArgsConstructor
    static class LessonReq {
        String title, duration, videoUrl;
        Integer orderIndex;
    }

    @Getter @Setter @NoArgsConstructor
    static class ProgressReq {
        Long lessonId;
        Boolean completed;
    }

    // ---- Helper: build course response map ----

    private Map<String, Object> courseToMap(Course c, Long userId) {
        List<Map<String, Object>> lessonMaps = c.getLessons().stream().map(l -> {
            boolean done = userId != null &&
                progressRepo.findByUserIdAndLessonId(userId, l.getId())
                    .map(LessonProgress::getCompleted).orElse(false);
            return Map.<String, Object>of(
                "id", l.getId(), "title", l.getTitle(),
                "duration", Objects.toString(l.getDuration(), ""),
                "videoUrl", Objects.toString(l.getVideoUrl(), ""),
                "orderIndex", Objects.toString(l.getOrderIndex(), "0"),
                "completed", done
            );
        }).collect(Collectors.toList());

        long completed = userId != null ? progressRepo.countCompletedLessons(userId, c.getId()) : 0;
        int total = c.getLessons().size();
        int pct = total > 0 ? (int) Math.round(completed * 100.0 / total) : 0;

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", c.getId());
        map.put("title", c.getTitle());
        map.put("description", Objects.toString(c.getDescription(), ""));
        map.put("instructor", c.getInstructor());
        map.put("category", Objects.toString(c.getCategory(), ""));
        map.put("level", Objects.toString(c.getLevel(), ""));
        map.put("duration", Objects.toString(c.getDuration(), ""));
        map.put("thumbnail", Objects.toString(c.getThumbnail(), "📖"));
        map.put("enrolledCount", c.getEnrolledCount());
        map.put("rating", c.getRating());
        map.put("lessons", lessonMaps);
        map.put("completedLessons", completed);
        map.put("progressPercent", pct);
        return map;
    }

    private Long getUid(Authentication auth) {
        if (auth == null) return null;
        return userRepo.findByEmail(auth.getName()).map(User::getId).orElse(null);
    }

    // ---- Endpoints ----

    /** GET /api/courses  — list all, optional ?search= & ?category= & ?level= */
    @GetMapping
    public ResponseEntity<?> listCourses(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String level,
            Authentication auth) {
        List<Course> courses;
        if (search != null && !search.isBlank()) courses = courseRepo.searchCourses(search.trim());
        else if (category != null && !category.isBlank()) courses = courseRepo.findByCategory(category);
        else courses = courseRepo.findAll();

        if (level != null && !level.isBlank())
            courses = courses.stream().filter(c -> level.equals(c.getLevel())).collect(Collectors.toList());

        Long uid = getUid(auth);
        return ResponseEntity.ok(courses.stream().map(c -> courseToMap(c, uid)).collect(Collectors.toList()));
    }

    /** GET /api/courses/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<?> getCourse(@PathVariable Long id, Authentication auth) {
        return courseRepo.findById(id)
            .map(c -> ResponseEntity.ok(courseToMap(c, getUid(auth))))
            .orElse(ResponseEntity.notFound().build());
    }

    /** POST /api/courses  (ADMIN only) */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCourse(@Valid @RequestBody CourseRequest req) {
        Course course = Course.builder()
            .title(req.title).description(req.description)
            .instructor(req.instructor).category(req.category)
            .level(req.level).duration(req.duration).thumbnail(req.thumbnail)
            .build();
        course = courseRepo.save(course);

        if (req.lessons != null) {
            final Course saved = course;
            List<Lesson> lessons = new ArrayList<>();
            for (int i = 0; i < req.lessons.size(); i++) {
                LessonReq lr = req.lessons.get(i);
                lessons.add(Lesson.builder()
                    .title(lr.title).duration(lr.duration)
                    .videoUrl(lr.videoUrl).orderIndex(i)
                    .course(saved).build());
            }
            lessonRepo.saveAll(lessons);
        }
        return ResponseEntity.ok(courseToMap(courseRepo.findById(course.getId()).get(), null));
    }

    /** PUT /api/courses/{id}  (ADMIN only) */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateCourse(@PathVariable Long id, @Valid @RequestBody CourseRequest req) {
        return courseRepo.findById(id).map(c -> {
            c.setTitle(req.title); c.setDescription(req.description);
            c.setInstructor(req.instructor); c.setCategory(req.category);
            c.setLevel(req.level); c.setDuration(req.duration); c.setThumbnail(req.thumbnail);
            courseRepo.save(c);
            return ResponseEntity.ok(courseToMap(c, null));
        }).orElse(ResponseEntity.notFound().build());
    }

    /** DELETE /api/courses/{id}  (ADMIN only) */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        if (!courseRepo.existsById(id)) return ResponseEntity.notFound().build();
        courseRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Course deleted."));
    }

    /** POST /api/courses/{id}/enroll  (authenticated) */
    @PostMapping("/{id}/enroll")
    public ResponseEntity<?> enroll(@PathVariable Long id, Authentication auth) {
        Course course = courseRepo.findById(id).orElseThrow();
        User user = userRepo.findByEmail(auth.getName()).orElseThrow();
        if (user.getEnrolledCourses().contains(course))
            return ResponseEntity.badRequest().body(Map.of("error", "Already enrolled."));
        user.getEnrolledCourses().add(course);
        course.setEnrolledCount(course.getEnrolledCount() + 1);
        userRepo.save(user);
        courseRepo.save(course);
        return ResponseEntity.ok(Map.of("message", "Enrolled successfully!"));
    }

    /** GET /api/courses/my-courses  — courses the user is enrolled in */
    @GetMapping("/my-courses")
    public ResponseEntity<?> myCourses(Authentication auth) {
        User user = userRepo.findByEmail(auth.getName()).orElseThrow();
        Long uid = user.getId();
        return ResponseEntity.ok(
            user.getEnrolledCourses().stream()
                .map(c -> courseToMap(c, uid))
                .collect(Collectors.toList())
        );
    }

    /** POST /api/courses/{courseId}/lessons/{lessonId}/progress  — mark lesson done/undone */
    @PostMapping("/{courseId}/lessons/{lessonId}/progress")
    public ResponseEntity<?> updateProgress(
            @PathVariable Long courseId,
            @PathVariable Long lessonId,
            @RequestBody ProgressReq req,
            Authentication auth) {
        User user = userRepo.findByEmail(auth.getName()).orElseThrow();
        Lesson lesson = lessonRepo.findById(lessonId).orElseThrow();

        LessonProgress lp = progressRepo.findByUserIdAndLessonId(user.getId(), lessonId)
            .orElse(LessonProgress.builder().user(user).lesson(lesson).build());
        lp.setCompleted(req.completed);
        if (Boolean.TRUE.equals(req.completed)) lp.setCompletedAt(java.time.LocalDateTime.now());
        progressRepo.save(lp);

        long completed = progressRepo.countCompletedLessons(user.getId(), courseId);
        Course course = courseRepo.findById(courseId).orElseThrow();
        int pct = course.getLessons().size() > 0
            ? (int) Math.round(completed * 100.0 / course.getLessons().size()) : 0;

        return ResponseEntity.ok(Map.of(
            "lessonId", lessonId, "completed", req.completed,
            "courseProgress", pct, "completedLessons", completed
        ));
    }

    /** GET /api/courses/{courseId}/progress  — get user's progress for a course */
    @GetMapping("/{courseId}/progress")
    public ResponseEntity<?> getCourseProgress(@PathVariable Long courseId, Authentication auth) {
        User user = userRepo.findByEmail(auth.getName()).orElseThrow();
        List<LessonProgress> progs = progressRepo.findByUserIdAndLessonCourseId(user.getId(), courseId);
        Course course = courseRepo.findById(courseId).orElseThrow();
        long completed = progs.stream().filter(LessonProgress::getCompleted).count();
        int pct = course.getLessons().size() > 0
            ? (int) Math.round(completed * 100.0 / course.getLessons().size()) : 0;

        return ResponseEntity.ok(Map.of(
            "courseId", courseId,
            "totalLessons", course.getLessons().size(),
            "completedLessons", completed,
            "progressPercent", pct,
            "completedLessonIds", progs.stream()
                .filter(LessonProgress::getCompleted)
                .map(p -> p.getLesson().getId())
                .collect(Collectors.toList())
        ));
    }
}
