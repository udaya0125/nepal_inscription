import React, { useEffect, useState } from "react";
import axios from "axios";
import { X } from "lucide-react";

const AddCategoryForm = ({ showForm, setShowForm, setReloadTrigger }) => {
    const [submitting, setSubmitting] = useState(false);
    const [categoryForm, setCategoryForm] = useState({
        name: "",
        has_sub_category: false,
    });

    // Lock body scroll when modal is open
    useEffect(() => {
        if (showForm) {
            document.body.style.overflow = "hidden";
            document.body.style.paddingRight = "15px"; // Prevent layout shift
        } else {
            document.body.style.overflow = "unset";
            document.body.style.paddingRight = "0px";
        }

        // Cleanup function
        return () => {
            document.body.style.overflow = "unset";
            document.body.style.paddingRight = "0px";
        };
    }, [showForm]);

    // Create new category
    const handleCreate = async (payload) => {
        await axios.post(route("ourcategories.store"), payload);
        setReloadTrigger((prev) => !prev);
    };

    // Handle form submit
    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            name: categoryForm.name,
            has_sub_category: Boolean(categoryForm.has_sub_category),
        };

        try {
            setSubmitting(true);
            await handleCreate(payload);

            // Reset and close
            setCategoryForm({ name: "", has_sub_category: false });
            setShowForm(false);
        } catch (error) {
            console.error("Error creating category:", error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCategoryForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleToggleChange = (e) => {
        setCategoryForm((prev) => ({
            ...prev,
            has_sub_category: e.target.checked,
        }));
    };

    const handleClose = () => {
        setCategoryForm({ name: "", has_sub_category: false });
        setShowForm(false);
    };

    if (!showForm) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm  flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Add New Category
                    </h2>
                    <button
                        onClick={handleClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Category Name{" "}
                            <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={categoryForm.name}
                            onChange={handleChange}
                            required
                            placeholder="Enter category name"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                    </div>

                    {/* Has Sub Category Toggle */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Has Sub Category
                        </label>
                        <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                            <div>
                                <p className="text-sm font-medium text-gray-800">
                                    Allow sub categories
                                </p>
                                <p className="text-xs text-gray-500">
                                    Enable if this category can have
                                    subcategories
                                </p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer ml-4 flex-shrink-0">
                                <input
                                    type="checkbox"
                                    name="has_sub_category"
                                    checked={categoryForm.has_sub_category}
                                    onChange={handleToggleChange}
                                    className="sr-only peer"
                                />
                                <div className="w-10 h-6 bg-gray-300 peer-checked:bg-indigo-600 rounded-full transition-colors duration-200 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-transform after:duration-200 peer-checked:after:translate-x-4" />
                            </label>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {submitting ? "Creating..." : "Create Category"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddCategoryForm;

