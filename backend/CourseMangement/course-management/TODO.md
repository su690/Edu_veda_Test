# Course Management Service Refactoring TODO

## Phase 1: Update pom.xml
- [ ] Change artifactId from "CourseMangement" to "course-management"
- [ ] Update name and description

## Phase 2: Rename Main Application Class
- [ ] Rename CourseMangementApplication.java to CourseManagementApplication.java
- [ ] Update package declaration to com.eduveda.coursemanagement

## Phase 3: Rename Package Directory
- [ ] Rename directory from CourseMangement to coursemanagement

## Phase 4: Update All Java Files Package Declarations
- [ ] Update package in all entity classes
- [ ] Update package in all repository classes
- [ ] Update package in all service classes
- [ ] Update package in all controller classes
- [ ] Update package in config classes

## Phase 5: Update Configuration
- [ ] Update application.properties spring.application.name to "course-management"

## Phase 6: Testing and Validation
- [ ] Clean and compile project
- [ ] Run application and verify startup
- [ ] Test API endpoints
- [ ] Verify Eureka service registration (if applicable)
