package com.learning.service;

import com.learning.model.Course;
import com.learning.model.Lesson;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class CourseService {
    private final List<Course> courses = new ArrayList<>();

    public CourseService() {
        Course webDev = new Course(1, "Web Development Bootcamp", 
            "Learn HTML, CSS, JavaScript, React, and Node.js from scratch. Build real-world projects.", 
            "Dea Mishra", 42, "Beginner", "Development", 
            "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=300&h=200&fit=crop");
        webDev.getLessons().add(new Lesson(1, "HTML Basics", 45, "https://www.youtube.com/embed/UB1O30fR-EE"));
        webDev.getLessons().add(new Lesson(2, "CSS Fundamentals", 60, "https://www.youtube.com/embed/OXGznpKZ_sA"));
        webDev.getLessons().add(new Lesson(3, "JavaScript Essentials", 90, "https://www.youtube.com/embed/W6NZfCO5SIk"));
        webDev.getLessons().add(new Lesson(4, "React Introduction", 120, "https://www.youtube.com/embed/w7ejDZ8SWv8"));
        courses.add(webDev);

        Course dataScience = new Course(2, "Data Science Masterclass", 
            "Python, Pandas, NumPy, Matplotlib, and Machine Learning fundamentals.", 
            "Dr. Arjun Sharma", 56, "Intermediate", "Data Science", 
            "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&h=200&fit=crop");
        dataScience.getLessons().add(new Lesson(1, "Python Basics", 60, "https://www.youtube.com/embed/kqtD5dpn9C8"));
        dataScience.getLessons().add(new Lesson(2, "NumPy & Pandas", 90, "https://www.youtube.com/embed/vmEHCJofslg"));
        dataScience.getLessons().add(new Lesson(3, "Data Visualization", 75, "https://www.youtube.com/embed/3Xc3CA655Y4"));
        dataScience.getLessons().add(new Lesson(4, "Intro to ML", 120, "https://www.youtube.com/embed/GwIo3gDZCVQ"));
        courses.add(dataScience);

        Course uiux = new Course(3, "UI/UX Design Principles", 
            "Learn design thinking, wireframing, prototyping, and user research.", 
            "Priya Kulkarni", 28, "Beginner", "Design", 
            "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=300&h=200&fit=crop");
        uiux.getLessons().add(new Lesson(1, "Design Thinking", 45, "https://www.youtube.com/embed/_66dQKkCvAY"));
        uiux.getLessons().add(new Lesson(2, "Wireframing", 60, "https://www.youtube.com/embed/QcP2ao_kM1Q"));
        uiux.getLessons().add(new Lesson(3, "Prototyping with Figma", 90, "https://www.youtube.com/embed/FTFaQWZBqQ8"));
        courses.add(uiux);

        Course springBoot = new Course(4, "Java Spring Boot Mastery", 
            "Build REST APIs, microservices, and full-stack apps with Spring Boot.", 
            "Dea Mishra", 50, "Advanced", "Development", 
            "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=300&h=200&fit=crop");
        springBoot.getLessons().add(new Lesson(1, "Spring Framework Basics", 60, "https://www.youtube.com/embed/5wYnoCbMVPY"));
        springBoot.getLessons().add(new Lesson(2, "Spring Boot REST APIs", 90, "https://www.youtube.com/embed/msXL2oDexqw"));
        springBoot.getLessons().add(new Lesson(3, "Database Integration", 75, "https://www.youtube.com/embed/8SGI_XS5afw"));
        springBoot.getLessons().add(new Lesson(4, "Security & Deployment", 120, "https://www.youtube.com/embed/KxqlJblhzfI"));
        courses.add(springBoot);

        Course aws = new Course(5, "Cloud Computing with AWS", 
            "Learn EC2, S3, Lambda, RDS, and cloud architecture best practices.", 
            "Ramesh Nair", 40, "Intermediate", "Cloud", 
            "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&h=200&fit=crop");
        aws.getLessons().add(new Lesson(1, "AWS Fundamentals", 45, "https://www.youtube.com/embed/r4YIdn2eTm4"));
        aws.getLessons().add(new Lesson(2, "EC2 & S3 Deep Dive", 90, "https://www.youtube.com/embed/tTs8oM4OCfE"));
        aws.getLessons().add(new Lesson(3, "Serverless with Lambda", 60, "https://www.youtube.com/embed/eOBq__h4OJ4"));
        courses.add(aws);

        Course marketing = new Course(6, "Digital Marketing Bootcamp", 
            "SEO, social media, content marketing, and analytics for beginners.", 
            "Neha Gupta", 35, "Beginner", "Marketing", 
            "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8ZGlnaXRhbCUyMG1hcmtldGluZ3xlbnwwfHwwfHx8MA%3D%3D");
        marketing.getLessons().add(new Lesson(1, "SEO Fundamentals", 60, "https://www.youtube.com/embed/-bZKSrBtRrs"));
        marketing.getLessons().add(new Lesson(2, "Content Marketing", 45, "https://www.youtube.com/embed/SRrhUyL6gzM"));
        marketing.getLessons().add(new Lesson(3, "Social Media Strategy", 60, "https://www.youtube.com/embed/j6FpL_6obW4"));
        courses.add(marketing);
    }

    public List<Course> getAllCourses() {
        return courses;
    }

    public Course getCourseById(int id) {
        return courses.stream().filter(c -> c.getId() == id).findFirst().orElse(null);
    }

    public List<Course> searchCourses(String query) {
        if (query == null || query.trim().isEmpty()) return courses;
        String lowerQuery = query.toLowerCase();
        List<Course> result = new ArrayList<>();
        for (Course c : courses) {
            if (c.getTitle().toLowerCase().contains(lowerQuery) || 
                c.getInstructor().toLowerCase().contains(lowerQuery) ||
                c.getCategory().toLowerCase().contains(lowerQuery)) {
                result.add(c);
            }
        }
        return result;
    }

    public List<Course> getCoursesByCategory(String category) {
        if (category == null || category.equals("all")) return courses;
        List<Course> result = new ArrayList<>();
        for (Course c : courses) {
            if (c.getCategory().toLowerCase().equals(category.toLowerCase())) {
                result.add(c);
            }
        }
        return result;
    }

    public String addCourse(Course course) {
        int newId = courses.stream().mapToInt(Course::getId).max().orElse(0) + 1;
        course.setId(newId);
        if (course.getLessons() == null) {
            course.setLessons(new ArrayList<>());
        }
        courses.add(course);
        return "Course added successfully";
    }

    public String deleteCourse(int id) {
        courses.removeIf(c -> c.getId() == id);
        return "Course deleted successfully";
    }
}