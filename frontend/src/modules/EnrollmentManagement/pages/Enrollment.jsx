import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../../shared/context/AppContext";
import { toast } from "react-toastify";

const API_BASE = "/api/v1";

const Enrollment = () => {
  const { currentUser, createNotification } = useContext(AppContext);
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState(new Set());
  const [resourcesCount, setResourcesCount] = useState({});

  useEffect(() => {
    // Load courses
    axios
      .get(`${API_BASE}/courses`)
      .then((res) => {
        const courseList = res.data.courses || res.data;
        setCourses(courseList);
        // Load resources count for each course
        courseList.forEach((course) => {
          axios
            .get(`${API_BASE}/resources?courseId=${course.id}`)
            .then((res) => {
              const resources = res.data || [];
              setResourcesCount((prev) => ({
                ...prev,
                [course.id]: resources.length,
              }));
            })
            .catch((err) => console.error(err));
        });
      })
      .catch((err) => console.error(err));

    // Load user's enrollments to track which courses they're enrolled in
    if (currentUser) {
      axios
        .get(`${API_BASE}/enrollments`)
        .then((res) => {
          const enrollments = res.data.enrollments || res.data;
          const userEnrollments = enrollments.filter(
            (e) => String(e.student_id) === String(currentUser.id)
          );
          const enrolledCourseIds = new Set(
            userEnrollments.map((e) => String(e.course_id))
          );
          setEnrolledCourses(enrolledCourseIds);
        })
        .catch((err) => console.error(err));
    }
  }, [currentUser]);

  const handleEnroll = async (course) => {
    if (!currentUser) {
      return;
    }

    const isEnrolled = enrolledCourses.has(String(course.id));

    try {
      if (isEnrolled) {
        // Unenroll - find the enrollment ID first
        const enrollmentsResponse = await axios.get(`${API_BASE}/enrollments`);
        const enrollments =
          enrollmentsResponse.data.enrollments || enrollmentsResponse.data;
        const enrollment = enrollments.find(
          (e) =>
            String(e.student_id) === String(currentUser.id) &&
            String(e.course_id) === String(course.id)
        );

        if (enrollment) {
          await axios.delete(`${API_BASE}/enrollments/${enrollment.id}`);
          // Remove progress data when unenrolling
          await axios.delete(
            `${API_BASE}/module_progress?user_id=${currentUser.id}&course_id=${course.id}`
          );
          toast.success("Unenrolled successfully!");
          setEnrolledCourses((prev) => {
            const newSet = new Set(prev);
            newSet.delete(String(course.id));
            return newSet;
          });
        }
      } else {
        // Enroll
        await axios.post(`${API_BASE}/enrollments`, {
          student_id: currentUser.id,
          course_id: course.id,
        });
        
        // Create notification for the instructor
        await createNotification(
          course.instructorId,
          'enrollment',
          'New Student Enrollment',
          `${currentUser.name} has enrolled in your course "${course.title}"`,
          course.id,
          'course'
        );
        
        // Create notification for the student
        await createNotification(
          currentUser.id,
          'enrollment',
          'Enrollment Confirmed',
          `You have successfully enrolled in "${course.title}"`,
          course.id,
          'course'
        );
        
        toast.success("Enrolled successfully!");
        setEnrolledCourses((prev) => new Set(prev).add(String(course.id)));
        navigate(`/course-player/${course.id}`);
      }
      // The server automatically creates/removes notifications when enrollments are posted/deleted
    } catch (err) {
      console.error("Error:", err);
      toast.error(isEnrolled ? "Error unenrolling" : "Error enrolling");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Enroll in Courses</h2>
      <div className="flex flex-wrap gap-6">
        {courses.map((course) => (
          <div key={course.id} className="border p-4 rounded w-72 bg-white">
            <h3 className="text-lg font-bold">{course.title}</h3>
            <p>Instructor: {course.instructor}</p>
            <p>Lessons: {resourcesCount[course.id] || 0}</p>
            <button
              className={`${
                enrolledCourses.has(String(course.id))
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-green-500 hover:bg-green-600"
              } text-white px-3 py-1 mt-3 rounded`}
              onClick={() => handleEnroll(course)}
            >
              {enrolledCourses.has(String(course.id)) ? "Unenroll" : "Enroll"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Enrollment;
