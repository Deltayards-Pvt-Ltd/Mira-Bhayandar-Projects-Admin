import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AppConetxt } from "../context/context";
import axios from "axios";
import { toast } from "react-toastify";
import { uploadBlogImageToS3 } from "../utils/s3Upload";
import { resolveAssetUrl } from "../utils/resolveAssetUrl";

const UpdateBlog = () => {
  const { id } = useParams();
  const { navigate, backendUrl } = useContext(AppConetxt);

  const [formData, setFormData] = useState({
    title: "",
    tagline: "",
    summary: "",
    content: "",
    writer: "",
  });
  const [existingImage, setExistingImage] = useState("");
  const [blogImage, setBlogImage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/blog/${id}`);
        if (cancelled) return;
        if (data?.success && data.blog) {
          const blog = data.blog;
          setFormData({
            title: blog.title || "",
            tagline: blog.tagline || "",
            summary: blog.summary || "",
            content: blog.content || "",
            writer: blog.writer || "",
          });
          setExistingImage(blog.image || "");
        } else {
          toast.error("Blog not found", { autoClose: 2000 });
          navigate("/allBlogs");
        }
      } catch (error) {
        console.log(error);
        toast.error("Failed to load blog", { autoClose: 2000 });
        navigate("/allBlogs");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, backendUrl, navigate]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    setBlogImage(e.target.files[0] || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let imageUrl = existingImage;
      if (blogImage) {
        imageUrl = (await uploadBlogImageToS3(backendUrl, blogImage)) || existingImage;
      }

      const response = await axios.post(`${backendUrl}/api/blog/updateBlog/${id}`, {
        ...formData,
        image: imageUrl,
      });

      if (response.data.success) {
        toast.success("Blog Updated", { autoClose: 2000 });
        navigate("/allBlogs");
      } else {
        toast.error("Failed to update blog", { autoClose: 2000 });
      }
    } catch (error) {
      console.log(error);
      toast.error("An error occurred", { autoClose: 2000 });
    }
  };

  if (loading) {
    return (
      <div className="admin-page flex min-h-[40vh] items-center justify-center">
        <p className="text-cream-muted">Loading blog…</p>
      </div>
    );
  }

  const previewSrc = existingImage ? resolveAssetUrl(existingImage, backendUrl) : "";

  return (
    <div className="admin-page">
      <div className="admin-form-card max-w-5xl mx-auto space-y-6">
        <h1 className="text-3xl font-extrabold text-center text-white">
          Update Blog
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm  mb-2 text-white">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              required
              placeholder="Enter blog title"
              className="w-full text-white rounded-lg border border-gray-300 bg-gray-800 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm mb-2 text-white">Tagline</label>
            <input
              type="text"
              name="tagline"
              value={formData.tagline}
              onChange={handleFormChange}
              placeholder="e.g. Infrastructure, Market update, Regulation"
              className="w-full text-white rounded-lg border border-gray-300 bg-gray-800 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm mb-2 text-white">Summary / Overview</label>
            <textarea
              name="summary"
              value={formData.summary}
              onChange={handleFormChange}
              placeholder="Short overview for the blog card"
              rows={3}
              className="w-full text-white rounded-lg border border-gray-300 bg-gray-800 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm text-white mb-1">
              Content
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleFormChange}
              required
              placeholder="Write your blog content..."
              rows={5}
              className="w-full text-white rounded-lg border border-gray-300 bg-gray-800 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm  text-white mb-1">
              Writer
            </label>
            <input
              type="text"
              name="writer"
              value={formData.writer}
              onChange={handleFormChange}
              required
              placeholder="Author name"
              className="w-full text-white rounded-lg border border-gray-300 bg-gray-800 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Blog Image
            </label>
            {previewSrc ? (
              <img
                src={previewSrc}
                alt="Current blog"
                className="mb-3 h-32 w-auto rounded-lg object-cover"
              />
            ) : null}
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-sm rounded-lg border border-gray-300 bg-gray-800 px-3 py-2 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-sm file:font-medium file:bg-white file:text-black hover:file:bg-black hover:file:text-white"
            />
            {blogImage && (
              <p className="mt-2 text-sm text-white">
                Selected: {blogImage.name}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-yellow-200  border rounded-md text-black shadow-md hover:bg-black hover:text-white hover:border-white transition"
            >
              Update Blog
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateBlog;
