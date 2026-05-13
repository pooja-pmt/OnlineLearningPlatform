package com.learnflow.repository;

import com.learnflow.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    List<Course> findByCategory(String category);
    List<Course> findByLevel(String level);

    @Query("SELECT c FROM Course c WHERE " +
           "LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(c.instructor) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(c.category) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Course> searchCourses(@Param("keyword") String keyword);

    @Query("SELECT c FROM Course c JOIN c.lessons l WHERE l.id IN " +
           "(SELECT lp.lesson.id FROM LessonProgress lp WHERE lp.user.id = :userId AND lp.completed = true)")
    List<Course> findCoursesWithProgressByUser(@Param("userId") Long userId);
}
