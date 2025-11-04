// src/pages/EditCourseVideos.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { extractYouTubeId } from "../../../shared/utils/videoUtils";
import { API_BASE } from "../../../shared/config/apiConfig";

const EditCourseVideos = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [resources, setResources] = useState([]);
  const [lectureTitle, setLectureTitle] = useState("");
  const [lectureDuration, setLectureDuration] = useState("");
  const [lectureLink, setLectureLink] = useState("");

  useEffect(() => {
    axios
      .get(`${API_BASE}/courses/${id}`)
      .then((res) => setCourse(res.data))
      .catch((err) => console.error(err));

    axios
      .get(`${API_BASE}/resources?courseId=${id}`)
      .then((res) => setResources(res.data))
      .catch((err) => console.error(err));
  }, [id]);

  if (!course) return <p className="text-center mt-5">Loading course...</p>;

  const handleCourseChange = (e) =>
    setCourse({ ...course, [e.target.name]: e.target.value });

  const handleAddResource = async () => {
    const videoId = extractYouTubeId(lectureLink);
    if (!videoId) return console.log("Invalid YouTube link");

    const newResource = {
      courseId: id,
      title: lectureTitle,
      duration: lectureDuration,
      youtubeId: videoId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: course.instructorId,
      updated_by: course.instructorId,
      version: 1,
    };

    try {
      const res = await axios.post(`${API_BASE}/resources`, newResource);
      setResources([...resources, res.data]);
      setLectureTitle("");
      setLectureDuration("");
      setLectureLink("");
    } catch (err) {
      console.error("Error adding resource:", err);
    }
  };

  const handleDeleteResource = async (resourceId) => {
    try {
      await axios.delete(`${API_BASE}/resources/${resourceId}`);
      setResources(resources.filter((res) => res.id !== resourceId));
    } catch (err) {
      console.error("Error deleting resource:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_BASE}/courses/${id}`, course);
      toast.success("Course updated successfully!");
      navigate("/instructor-dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Error updating course");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg mt-6">
      <h2 className="text-2xl font-bold mb-4">Edit Course Videos</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="title"
          value={course.title}
          onChange={handleCourseChange}
          className="w-full border p-2 rounded"
          placeholder="Course Title"
          required
        />
        <textarea
          name="description"
          value={course.description}
          onChange={handleCourseChange}
          className="w-full border p-2 rounded"
          placeholder="Description"
          required
        />
        <input
          type="text"
          name="image"
          value={course.image}
          onChange={handleCourseChange}
          className="w-full border p-2 rounded"
          placeholder="Image URL"
          required
        />

        <div className="border p-4 rounded bg-gray-50">
          <h3 className="font-semibold">Resources</h3>
          <ul>
            {resources.map((res, idx) => (
              <li
                key={res.id}
                className="flex justify-between p-1 bg-gray-100 rounded mb-1"
              >
                {res.title} ({res.duration})
                <button
                  type="button"
                  onClick={() => handleDeleteResource(res.id)}
                  className="text-red-600"
                >
                  ❌
                </button>
              </li>
            ))}
          </ul>

          <input
            placeholder="Title"
            value={lectureTitle}
            onChange={(e) => setLectureTitle(e.target.value)}
            className="w-full border p-1 rounded my-1"
          />
          <input
            placeholder="Duration"
            value={lectureDuration}
            onChange={(e) => setLectureDuration(e.target.value)}
            className="w-full border p-1 rounded my-1"
          />
          <input
            placeholder="YouTube Link"
            value={lectureLink}
            onChange={(e) => setLectureLink(e.target.value)}
            className="w-full border p-1 rounded my-1"
          />
          <button
            type="button"
            onClick={handleAddResource}
            className="bg-blue-600 text-white px-2 py-1 rounded mt-1"
          >
            Add Resource
          </button>
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
        >
          Save Videos
        </button>
      </form>
    </div>
  );
};

export default EditCourseVideos;
