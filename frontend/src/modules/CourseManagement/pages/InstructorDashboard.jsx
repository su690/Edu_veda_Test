// src/pages/InstructorDashboard.jsx
import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../../../shared/context/AppContext";

const API_BASE = "/api/v1";

export default function InstructorDashboard() {
  const { currentUser } = useContext(AppContext);
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  const fetchCourses = () => {
    if (!currentUser?.id) return;
    axios
      .get(`${API_BASE}/courses?instructorId=${currentUser.id}`)
      .then((res) => setCourses(res.data.courses || res.data))
      .catch((err) =>
        console.error("Error fetching instructor courses", err)
      );
  };

  useEffect(() => {
    fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const handleDeleteCourse = async (courseId, courseTitle) => {
    const confirmed = window.confirm(
      `⚠️ Are you sure you want to delete "${courseTitle}"?\n\nThis will permanently delete:\n- The course\n- All course resources (videos)\n- All assessments\n- All student enrollments\n- All student submissions\n\nThis action cannot be undone!`
    );

    if (!confirmed) return;

    const doubleConfirm = window.confirm(
      `Final confirmation: Delete "${courseTitle}" and ALL related data?`
    );

    if (!doubleConfirm) return;

    try {
      // Delete all resources for this course
      const resourcesRes = await axios.get(`${API_BASE}/resources?courseId=${courseId}`);
      const resources = Array.isArray(resourcesRes.data)
        ? resourcesRes.data
        : resourcesRes.data.resources || [];

      for (const resource of resources) {
        await axios.delete(`${API_BASE}/resources/${resource.id}`);
      }

      // Delete all assessments for this course
      const assessmentsRes = await axios.get(`${API_BASE}/assessments?course_id=${courseId}`);
      const assessments = Array.isArray(assessmentsRes.data)
        ? assessmentsRes.data
        : assessmentsRes.data.assessments || [];

      for (const assessment of assessments) {
        // Delete all submissions for this assessment
        const submissionsRes = await axios.get(
          `${API_BASE}/submissions?assessment_id=${assessment.id}`
        );
        const submissions = Array.isArray(submissionsRes.data)
          ? submissionsRes.data
          : submissionsRes.data.submissions || [];

        for (const submission of submissions) {
          await axios.delete(`${API_BASE}/submissions/${submission.id}`);
        }

        // Delete the assessment
        await axios.delete(`${API_BASE}/assessments/${assessment.id}`);
      }

      // Delete all enrollments for this course
      const enrollmentsRes = await axios.get(`${API_BASE}/enrollments?course_id=${courseId}`);
      const enrollments = Array.isArray(enrollmentsRes.data)
        ? enrollmentsRes.data
        : enrollmentsRes.data.enrollments || [];

      for (const enrollment of enrollments) {
        await axios.delete(`${API_BASE}/enrollments/${enrollment.id}`);
      }

      // Delete all module progress for this course
      const progressRes = await axios.get(`${API_BASE}/module_progress?course_id=${courseId}`);
      const progressData = Array.isArray(progressRes.data)
        ? progressRes.data
        : progressRes.data.module_progress || [];

      for (const progress of progressData) {
        await axios.delete(`${API_BASE}/module_progress/${progress.id}`);
      }

      // Finally, delete the course
      await axios.delete(`${API_BASE}/courses/${courseId}`);

      toast.success(`Course "${courseTitle}" deleted successfully!`);
      
      // Refresh the course list
      fetchCourses();
    } catch (err) {
      console.error("Error deleting course:", err);
      toast.error("Failed to delete course. Please try again.");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Instructor Dashboard</h1>

      <div className="flex flex-wrap gap-4 mb-6">
        <button
          onClick={() => navigate("/create-course")}
          className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          + Create New Course
        </button>
        <button
          onClick={() => navigate("/create-assessment")}
          className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          + Create New Assessment
        </button>
        <button
          onClick={() => navigate("/create-announcement")}
          className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          + Create New Announcement
        </button>
      </div>

      {courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white shadow rounded-lg p-4 hover:shadow-lg transition"
            >
              <img
                src={course.image}
                alt={course.title}
                className="w-full h-40 object-cover rounded mb-3"
              />
              <h2 className="text-lg font-semibold">{course.title}</h2>
              <p className="text-indigo-600 font-bold">{course.price}</p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => navigate(`/edit-course/${course.id}`)}
                  className="flex-1 px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteCourse(course.id, course.title)}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition flex items-center gap-1"
                  title="Delete Course"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-600 mt-4">
          You haven’t created any courses yet.
        </p>
      )}
    </div>
  );
}
