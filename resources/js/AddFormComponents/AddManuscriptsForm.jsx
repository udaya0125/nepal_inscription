// import axios from 'axios';
// import { ImagePlus, Trash2, UploadCloud, X } from 'lucide-react';
// import React, { useEffect, useRef, useState } from 'react';
// import ReactQuill from 'react-quill';
// import 'react-quill/dist/quill.snow.css';

// const emptyForm = {
//     title: "",
//     subject: "",
//     collection: "",
//     script: "",
//     description: "",
//     beginning: "",
//     ending: "",
//     note: "",
//     image: null,
// };

// const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

// const quillModules = {
//     toolbar: [
//         [{ header: [1, 2, 3, false] }],
//         ["bold", "italic", "underline", "strike"],
//         [{ list: "ordered" }, { list: "bullet" }],
//         ["link", "blockquote"],
//         ["clean"],
//     ],
// };

// const quillFormats = [
//     "header",
//     "bold",
//     "italic",
//     "underline",
//     "strike",
//     "list",
//     "bullet",
//     "link",
//     "blockquote",
// ];

// const QUILL_HEIGHT = "160px";

// const quillStyles = `
//     .manuscript-quill .ql-toolbar.ql-snow {
//         border-top-left-radius: 0.5rem;
//         border-top-right-radius: 0.5rem;
//     }
//     .manuscript-quill .ql-container.ql-snow {
//         height: ${QUILL_HEIGHT};
//         border-bottom-left-radius: 0.5rem;
//         border-bottom-right-radius: 0.5rem;
//     }
//     .manuscript-quill .ql-editor {
//         height: 100%;
//         overflow-y: auto;
//     }
// `;

// const isQuillEmpty = (html) => !html || html === "<p><br></p>";

// const AddManuscriptsForm = ({
//     showForm,
//     setShowForm,
//     setReloadTrigger,
// }) => {
//     const [submitting, setSubmitting] = useState(false);
//     const [errors, setErrors] = useState({});
//     const [manuscriptForm, setManuscriptForm] = useState(emptyForm);
//     const [previewUrl, setPreviewUrl] = useState(null);
//     const [dragActive, setDragActive] = useState(false);
//     const fileInputRef = useRef(null);

//     // Reset form whenever the modal opens
//     useEffect(() => {
//         if (showForm) {
//             setManuscriptForm(emptyForm);
//             setErrors({});
//         }
//     }, [showForm]);

//     // Create / revoke object URL for the selected image preview
//     useEffect(() => {
//         if (!manuscriptForm.image) {
//             setPreviewUrl(null);
//             return;
//         }
//         const url = URL.createObjectURL(manuscriptForm.image);
//         setPreviewUrl(url);
//         return () => URL.revokeObjectURL(url);
//     }, [manuscriptForm.image]);

//     const handleCreate = async (formData) => {
//         try {
//             await axios.post(route("ourmanuscripts.store"), formData, {
//                 headers: { "Content-Type": "multipart/form-data" },
//             });
//             setReloadTrigger((prev) => !prev);
//         } catch (error) {
//             console.log("Error creating manuscript", error);
//             throw error;
//         }
//     };

//     const handleClose = () => {
//         setShowForm(false);
//         setManuscriptForm(emptyForm);
//         setErrors({});
//         setDragActive(false);
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setErrors({});

//         const formData = new FormData();
//         for (const key in manuscriptForm) {
//             const value = manuscriptForm[key];
//             if (value === null || value === "") continue;
//             if (typeof value === "string" && isQuillEmpty(value)) continue;
//             formData.append(key, value);
//         }

//         // New manuscripts are always created as draft
//         formData.set("status", "draft");

//         try {
//             setSubmitting(true);
//             await handleCreate(formData);
//             handleClose();
//         } catch (error) {
//             if (error.response?.status === 422) {
//                 setErrors(error.response.data.errors || {});
//             }
//             console.log("Error saving data", error);
//         } finally {
//             setSubmitting(false);
//         }
//     };

//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setManuscriptForm((prev) => ({ ...prev, [name]: value }));
//     };

//     const handleQuillChange = (name) => (value) => {
//         setManuscriptForm((prev) => ({
//             ...prev,
//             [name]: isQuillEmpty(value) ? "" : value,
//         }));
//     };

//     const setImageFile = (file) => {
//         if (!file) return;
//         if (!ACCEPTED_TYPES.includes(file.type)) {
//             setErrors((prev) => ({
//                 ...prev,
//                 image: ["Only PNG, JPG or WEBP images are allowed."],
//             }));
//             return;
//         }
//         setErrors((prev) => {
//             const { image, ...rest } = prev;
//             return rest;
//         });
//         setManuscriptForm((prev) => ({ ...prev, image: file }));
//     };

//     const handleFileInput = (e) => {
//         setImageFile(e.target.files?.[0]);
//         e.target.value = "";
//     };

//     const handleDrag = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         if (e.type === "dragenter" || e.type === "dragover") {
//             setDragActive(true);
//         } else if (e.type === "dragleave") {
//             setDragActive(false);
//         }
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setDragActive(false);
//         setImageFile(e.dataTransfer.files?.[0]);
//     };

//     const removeSelectedImage = () => {
//         setManuscriptForm((prev) => ({ ...prev, image: null }));
//     };

//     if (!showForm) return null;

//     const inputClass =
//         "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500";
//     const labelClass = "block text-sm font-medium text-gray-700 mb-1";
//     const errorClass = "text-red-500 text-xs mt-1";

//     const renderQuill = (name, label) => (
//         <div>
//             <label className={labelClass}>{label}</label>
//             <ReactQuill
//                 theme="snow"
//                 value={manuscriptForm[name]}
//                 onChange={handleQuillChange(name)}
//                 modules={quillModules}
//                 formats={quillFormats}
//                 className="manuscript-quill bg-white"
//             />
//             {errors[name] && <p className={errorClass}>{errors[name][0]}</p>}
//         </div>
//     );

//     const renderTextInput = (name, label) => (
//         <div>
//             <label className={labelClass}>{label}</label>
//             <input
//                 type="text"
//                 name={name}
//                 value={manuscriptForm[name]}
//                 onChange={handleChange}
//                 className={inputClass}
//                 maxLength={255}
//             />
//             {errors[name] && <p className={errorClass}>{errors[name][0]}</p>}
//         </div>
//     );

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm  flex items-center justify-center p-4 z-50">
//             <style>{quillStyles}</style>
//             <div className="bg-white rounded-xl max-w-3xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
//                 <div className="flex justify-between items-center mb-6">
//                     <h2 className="text-2xl font-bold text-gray-800">
//                         Add New Manuscript
//                     </h2>
//                     <button
//                         type="button"
//                         onClick={handleClose}
//                         className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//                     >
//                         <X size={24} />
//                     </button>
//                 </div>

//                 <form onSubmit={handleSubmit} className="space-y-4">
//                     <div>
//                         <label className={labelClass}>Title *</label>
//                         <input
//                             type="text"
//                             name="title"
//                             value={manuscriptForm.title}
//                             onChange={handleChange}
//                             className={inputClass}
//                             required
//                         />
//                         {errors.title && <p className={errorClass}>{errors.title[0]}</p>}
//                     </div>

//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                         {renderTextInput("subject", "Subject")}
//                         {renderTextInput("collection", "Collection")}
//                         {renderTextInput("script", "Script")}
//                     </div>

//                     {renderQuill("description", "Description")}
//                     {renderQuill("beginning", "Beginning")}
//                     {renderQuill("ending", "Ending")}
//                     {renderQuill("note", "Note")}

//                     <div>
//                         <label className={labelClass}>Image</label>

//                         <input
//                             ref={fileInputRef}
//                             type="file"
//                             name="image"
//                             accept="image/png,image/jpeg,image/webp"
//                             onChange={handleFileInput}
//                             className="hidden"
//                         />

//                         {previewUrl ? (
//                             <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
//                                 <img
//                                     src={previewUrl}
//                                     alt="Manuscript preview"
//                                     className="w-full h-56 object-cover"
//                                 />
//                                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
//                                     <button
//                                         type="button"
//                                         onClick={() => fileInputRef.current?.click()}
//                                         className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-gray-800 text-sm font-medium hover:bg-gray-100"
//                                     >
//                                         <ImagePlus size={16} />
//                                         Replace
//                                     </button>
//                                     <button
//                                         type="button"
//                                         onClick={removeSelectedImage}
//                                         className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 text-white text-sm font-medium hover:bg-red-700"
//                                     >
//                                         <Trash2 size={16} />
//                                         Remove
//                                     </button>
//                                 </div>
//                                 <div className="px-3 py-2 text-xs text-gray-600 bg-white border-t border-gray-200 truncate">
//                                     {manuscriptForm.image.name} ({(manuscriptForm.image.size / 1024).toFixed(1)} KB)
//                                 </div>
//                             </div>
//                         ) : (
//                             <div
//                                 onClick={() => fileInputRef.current?.click()}
//                                 onDragEnter={handleDrag}
//                                 onDragOver={handleDrag}
//                                 onDragLeave={handleDrag}
//                                 onDrop={handleDrop}
//                                 className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
//                                     dragActive
//                                         ? "border-indigo-500 bg-indigo-50"
//                                         : "border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50/50"
//                                 }`}
//                             >
//                                 <UploadCloud
//                                     size={40}
//                                     className={`mx-auto mb-3 ${dragActive ? "text-indigo-600" : "text-gray-400"}`}
//                                 />
//                                 <p className="text-sm text-gray-700">
//                                     <span className="font-semibold text-indigo-600">Click to upload</span>{" "}
//                                     or drag and drop
//                                 </p>
//                                 <p className="text-xs text-gray-500 mt-1">PNG, JPG or WEBP</p>
//                             </div>
//                         )}

//                         {errors.image && <p className={errorClass}>{errors.image[0]}</p>}
//                     </div>

//                     <div className="flex justify-end gap-3 pt-2">
//                         <button
//                             type="button"
//                             onClick={handleClose}
//                             className="px-4 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100"
//                         >
//                             Cancel
//                         </button>
//                         <button
//                             type="submit"
//                             disabled={submitting}
//                             className="px-5 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
//                         >
//                             {submitting ? "Saving..." : "Create"}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default AddManuscriptsForm;




import axios from 'axios';
import { ImagePlus, Trash2, UploadCloud, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const emptyForm = {
    title: "",
    subject: "",
    collection: "",
    script: "",
    writing_Support: "",
    dimensions: "",
    scribe: "",
    date: "",
    place_of_creation: "",
    donor: "",
    shelf_mark: "",
    wchn_id: "",
    description: "",
    beginning: "",
    ending: "",
    colophon: "",
    note: "",
    image: null,
};

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

const quillModules = {
    toolbar: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ list: "ordered" }, { list: "bullet" }],
        ["link", "blockquote"],
        ["clean"],
    ],
};

const quillFormats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "bullet",
    "link",
    "blockquote",
];

const QUILL_HEIGHT = "160px";

const quillStyles = `
    .manuscript-quill .ql-toolbar.ql-snow {
        border-top-left-radius: 0.5rem;
        border-top-right-radius: 0.5rem;
    }
    .manuscript-quill .ql-container.ql-snow {
        height: ${QUILL_HEIGHT};
        border-bottom-left-radius: 0.5rem;
        border-bottom-right-radius: 0.5rem;
    }
    .manuscript-quill .ql-editor {
        height: 100%;
        overflow-y: auto;
    }
`;

const isQuillEmpty = (html) => !html || html === "<p><br></p>";

const AddManuscriptsForm = ({
    showForm,
    setShowForm,
    setReloadTrigger,
}) => {
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});
    const [manuscriptForm, setManuscriptForm] = useState(emptyForm);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);

    // Reset form whenever the modal opens
    useEffect(() => {
        if (showForm) {
            setManuscriptForm(emptyForm);
            setErrors({});
        }
    }, [showForm]);

    // Create / revoke object URL for the selected image preview
    useEffect(() => {
        if (!manuscriptForm.image) {
            setPreviewUrl(null);
            return;
        }
        const url = URL.createObjectURL(manuscriptForm.image);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [manuscriptForm.image]);

    const handleCreate = async (formData) => {
        try {
            await axios.post(route("ourmanuscripts.store"), formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setReloadTrigger((prev) => !prev);
        } catch (error) {
            console.log("Error creating manuscript", error);
            throw error;
        }
    };

    const handleClose = () => {
        setShowForm(false);
        setManuscriptForm(emptyForm);
        setErrors({});
        setDragActive(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        const formData = new FormData();
        for (const key in manuscriptForm) {
            const value = manuscriptForm[key];
            if (value === null || value === "") continue;
            if (typeof value === "string" && isQuillEmpty(value)) continue;
            formData.append(key, value);
        }

        // New manuscripts are always created as draft
        formData.set("status", "draft");

        try {
            setSubmitting(true);
            await handleCreate(formData);
            handleClose();
        } catch (error) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors || {});
            }
            console.log("Error saving data", error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setManuscriptForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleQuillChange = (name) => (value) => {
        setManuscriptForm((prev) => ({
            ...prev,
            [name]: isQuillEmpty(value) ? "" : value,
        }));
    };

    const setImageFile = (file) => {
        if (!file) return;
        if (!ACCEPTED_TYPES.includes(file.type)) {
            setErrors((prev) => ({
                ...prev,
                image: ["Only PNG, JPG or WEBP images are allowed."],
            }));
            return;
        }
        setErrors((prev) => {
            const { image, ...rest } = prev;
            return rest;
        });
        setManuscriptForm((prev) => ({ ...prev, image: file }));
    };

    const handleFileInput = (e) => {
        setImageFile(e.target.files?.[0]);
        e.target.value = "";
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        setImageFile(e.dataTransfer.files?.[0]);
    };

    const removeSelectedImage = () => {
        // Clear the preview at the same time as the file. Otherwise React can
        // briefly render the old preview URL while `image` is already null.
        setPreviewUrl(null);
        setManuscriptForm((prev) => ({ ...prev, image: null }));
    };

    if (!showForm) return null;

    const inputClass =
        "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500";
    const labelClass = "block text-sm font-medium text-gray-700 mb-1";
    const errorClass = "text-red-500 text-xs mt-1";

    const renderQuill = (name, label) => (
        <div>
            <label className={labelClass}>{label}</label>
            <ReactQuill
                theme="snow"
                value={manuscriptForm[name]}
                onChange={handleQuillChange(name)}
                modules={quillModules}
                formats={quillFormats}
                className="manuscript-quill bg-white"
            />
            {errors[name] && <p className={errorClass}>{errors[name][0]}</p>}
        </div>
    );

    const renderTextInput = (name, label) => (
        <div>
            <label className={labelClass}>{label}</label>
            <input
                type="text"
                name={name}
                value={manuscriptForm[name]}
                onChange={handleChange}
                className={inputClass}
                maxLength={255}
            />
            {errors[name] && <p className={errorClass}>{errors[name][0]}</p>}
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm  flex items-center justify-center p-4 z-50">
            <style>{quillStyles}</style>
            <div className="bg-white rounded-xl max-w-3xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Add New Manuscript
                    </h2>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className={labelClass}>Title *</label>
                        <input
                            type="text"
                            name="title"
                            value={manuscriptForm.title}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />
                        {errors.title && <p className={errorClass}>{errors.title[0]}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {renderTextInput("subject", "Subject")}
                        {renderTextInput("collection", "Collection")}
                        {renderTextInput("script", "Script")}
                        {renderTextInput("writing_Support", "Writing Support")}
                        {renderTextInput("dimensions", "Dimensions")}
                        {renderTextInput("scribe", "Scribe")}
                        {renderTextInput("date", "Date")}
                        {renderTextInput("place_of_creation", "Place of Creation")}
                        {renderTextInput("donor", "Donor")}
                        {renderTextInput("shelf_mark", "Shelf Mark")}
                        {renderTextInput("wchn_id", "WCHN ID")}
                    </div>

                    {renderQuill("description", "Description")}
                    {renderQuill("beginning", "Beginning")}
                    {renderQuill("ending", "Ending")}
                    {renderQuill("colophon", "Colophon")}
                    {renderQuill("note", "Note")}

                    <div>
                        <label className={labelClass}>Image</label>

                        <input
                            ref={fileInputRef}
                            type="file"
                            name="image"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleFileInput}
                            className="hidden"
                        />

                        {previewUrl && manuscriptForm.image ? (
                            <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                                <img
                                    src={previewUrl}
                                    alt="Manuscript preview"
                                    className="w-full h-56 object-cover"
                                />
                                <div className="absolute inset-0 bg-black/50 lg:opacity-0 lg:group-hover:opacity-100 lg:transition-opacity flex items-center justify-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-gray-800 text-sm font-medium hover:bg-gray-100"
                                    >
                                        <ImagePlus size={16} />
                                        Replace
                                    </button>
                                    <button
                                        type="button"
                                        onClick={removeSelectedImage}
                                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 text-white text-sm font-medium hover:bg-red-700"
                                    >
                                        <Trash2 size={16} />
                                        Remove
                                    </button>
                                </div>
                                <div className="px-3 py-2 text-xs text-gray-600 bg-white border-t border-gray-200 truncate">
                                    {manuscriptForm.image.name} ({(manuscriptForm.image.size / 1024).toFixed(1)} KB)
                                </div>
                            </div>
                        ) : (
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                onDragEnter={handleDrag}
                                onDragOver={handleDrag}
                                onDragLeave={handleDrag}
                                onDrop={handleDrop}
                                className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                                    dragActive
                                        ? "border-indigo-500 bg-indigo-50"
                                        : "border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50/50"
                                }`}
                            >
                                <UploadCloud
                                    size={40}
                                    className={`mx-auto mb-3 ${dragActive ? "text-indigo-600" : "text-gray-400"}`}
                                />
                                <p className="text-sm text-gray-700">
                                    <span className="font-semibold text-indigo-600">Click to upload</span>{" "}
                                    or drag and drop
                                </p>
                                <p className="text-xs text-gray-500 mt-1">PNG, JPG or WEBP</p>
                            </div>
                        )}

                        {errors.image && <p className={errorClass}>{errors.image[0]}</p>}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-4 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-5 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {submitting ? "Saving..." : "Create"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddManuscriptsForm;



// import axios from 'axios';
// import { ImagePlus, Trash2, UploadCloud, X } from 'lucide-react';
// import React, { useEffect, useRef, useState } from 'react';
// import ReactQuill from 'react-quill';
// import 'react-quill/dist/quill.snow.css';

// const emptyForm = {
//     title: "",
//     description: "",
//     beginning: "",
//     ending: "",
//     note: "",
//     image: null,
// };

// const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

// const quillModules = {
//     toolbar: [
//         [{ header: [1, 2, 3, false] }],
//         ["bold", "italic", "underline", "strike"],
//         [{ list: "ordered" }, { list: "bullet" }],
//         ["link", "blockquote"],
//         ["clean"],
//     ],
// };

// const quillFormats = [
//     "header",
//     "bold",
//     "italic",
//     "underline",
//     "strike",
//     "list",
//     "bullet",
//     "link",
//     "blockquote",
// ];

// const QUILL_HEIGHT = "160px";

// const quillStyles = `
//     .manuscript-quill .ql-toolbar.ql-snow {
//         border-top-left-radius: 0.5rem;
//         border-top-right-radius: 0.5rem;
//     }
//     .manuscript-quill .ql-container.ql-snow {
//         height: ${QUILL_HEIGHT};
//         border-bottom-left-radius: 0.5rem;
//         border-bottom-right-radius: 0.5rem;
//     }
//     .manuscript-quill .ql-editor {
//         height: 100%;
//         overflow-y: auto;
//     }
// `;

// const isQuillEmpty = (html) => !html || html === "<p><br></p>";

// const AddManuscriptsForm = ({
//     showForm,
//     setShowForm,
//     setReloadTrigger,
// }) => {
//     const [submitting, setSubmitting] = useState(false);
//     const [errors, setErrors] = useState({});
//     const [manuscriptForm, setManuscriptForm] = useState(emptyForm);
//     const [previewUrl, setPreviewUrl] = useState(null);
//     const [dragActive, setDragActive] = useState(false);
//     const fileInputRef = useRef(null);

//     // Reset form whenever the modal opens
//     useEffect(() => {
//         if (showForm) {
//             setManuscriptForm(emptyForm);
//             setErrors({});
//         }
//     }, [showForm]);

//     // Create / revoke object URL for the selected image preview
//     useEffect(() => {
//         if (!manuscriptForm.image) {
//             setPreviewUrl(null);
//             return;
//         }
//         const url = URL.createObjectURL(manuscriptForm.image);
//         setPreviewUrl(url);
//         return () => URL.revokeObjectURL(url);
//     }, [manuscriptForm.image]);

//     const handleCreate = async (formData) => {
//         try {
//             await axios.post(route("ourmanuscripts.store"), formData, {
//                 headers: { "Content-Type": "multipart/form-data" },
//             });
//             setReloadTrigger((prev) => !prev);
//         } catch (error) {
//             console.log("Error creating manuscript", error);
//             throw error;
//         }
//     };

//     const handleClose = () => {
//         setShowForm(false);
//         setManuscriptForm(emptyForm);
//         setErrors({});
//         setDragActive(false);
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setErrors({});

//         const formData = new FormData();
//         for (const key in manuscriptForm) {
//             const value = manuscriptForm[key];
//             if (value === null || value === "") continue;
//             if (typeof value === "string" && isQuillEmpty(value)) continue;
//             formData.append(key, value);
//         }

//         // New manuscripts are always created as draft
//         formData.set("status", "draft");

//         try {
//             setSubmitting(true);
//             await handleCreate(formData);
//             handleClose();
//         } catch (error) {
//             if (error.response?.status === 422) {
//                 setErrors(error.response.data.errors || {});
//             }
//             console.log("Error saving data", error);
//         } finally {
//             setSubmitting(false);
//         }
//     };

//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setManuscriptForm((prev) => ({ ...prev, [name]: value }));
//     };

//     const handleQuillChange = (name) => (value) => {
//         setManuscriptForm((prev) => ({
//             ...prev,
//             [name]: isQuillEmpty(value) ? "" : value,
//         }));
//     };

//     const setImageFile = (file) => {
//         if (!file) return;
//         if (!ACCEPTED_TYPES.includes(file.type)) {
//             setErrors((prev) => ({
//                 ...prev,
//                 image: ["Only PNG, JPG or WEBP images are allowed."],
//             }));
//             return;
//         }
//         setErrors((prev) => {
//             const { image, ...rest } = prev;
//             return rest;
//         });
//         setManuscriptForm((prev) => ({ ...prev, image: file }));
//     };

//     const handleFileInput = (e) => {
//         setImageFile(e.target.files?.[0]);
//         e.target.value = "";
//     };

//     const handleDrag = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         if (e.type === "dragenter" || e.type === "dragover") {
//             setDragActive(true);
//         } else if (e.type === "dragleave") {
//             setDragActive(false);
//         }
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setDragActive(false);
//         setImageFile(e.dataTransfer.files?.[0]);
//     };

//     const removeSelectedImage = () => {
//         setManuscriptForm((prev) => ({ ...prev, image: null }));
//     };

//     if (!showForm) return null;

//     const inputClass =
//         "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500";
//     const labelClass = "block text-sm font-medium text-gray-700 mb-1";
//     const errorClass = "text-red-500 text-xs mt-1";

//     const renderQuill = (name, label) => (
//         <div>
//             <label className={labelClass}>{label}</label>
//             <ReactQuill
//                 theme="snow"
//                 value={manuscriptForm[name]}
//                 onChange={handleQuillChange(name)}
//                 modules={quillModules}
//                 formats={quillFormats}
//                 className="manuscript-quill bg-white"
//             />
//             {errors[name] && <p className={errorClass}>{errors[name][0]}</p>}
//         </div>
//     );

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm  flex items-center justify-center p-4 z-50">
//             <style>{quillStyles}</style>
//             <div className="bg-white rounded-xl max-w-3xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
//                 <div className="flex justify-between items-center mb-6">
//                     <h2 className="text-2xl font-bold text-gray-800">
//                         Add New Manuscript
//                     </h2>
//                     <button
//                         type="button"
//                         onClick={handleClose}
//                         className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//                     >
//                         <X size={24} />
//                     </button>
//                 </div>

//                 <form onSubmit={handleSubmit} className="space-y-4">
//                     <div>
//                         <label className={labelClass}>Title *</label>
//                         <input
//                             type="text"
//                             name="title"
//                             value={manuscriptForm.title}
//                             onChange={handleChange}
//                             className={inputClass}
//                             required
//                         />
//                         {errors.title && <p className={errorClass}>{errors.title[0]}</p>}
//                     </div>

//                     {renderQuill("description", "Description")}
//                     {renderQuill("beginning", "Beginning")}
//                     {renderQuill("ending", "Ending")}
//                     {renderQuill("note", "Note")}

//                     <div>
//                         <label className={labelClass}>Image</label>

//                         <input
//                             ref={fileInputRef}
//                             type="file"
//                             name="image"
//                             accept="image/png,image/jpeg,image/webp"
//                             onChange={handleFileInput}
//                             className="hidden"
//                         />

//                         {previewUrl ? (
//                             <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
//                                 <img
//                                     src={previewUrl}
//                                     alt="Manuscript preview"
//                                     className="w-full h-56 object-cover"
//                                 />
//                                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
//                                     <button
//                                         type="button"
//                                         onClick={() => fileInputRef.current?.click()}
//                                         className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-gray-800 text-sm font-medium hover:bg-gray-100"
//                                     >
//                                         <ImagePlus size={16} />
//                                         Replace
//                                     </button>
//                                     <button
//                                         type="button"
//                                         onClick={removeSelectedImage}
//                                         className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 text-white text-sm font-medium hover:bg-red-700"
//                                     >
//                                         <Trash2 size={16} />
//                                         Remove
//                                     </button>
//                                 </div>
//                                 <div className="px-3 py-2 text-xs text-gray-600 bg-white border-t border-gray-200 truncate">
//                                     {manuscriptForm.image.name} ({(manuscriptForm.image.size / 1024).toFixed(1)} KB)
//                                 </div>
//                             </div>
//                         ) : (
//                             <div
//                                 onClick={() => fileInputRef.current?.click()}
//                                 onDragEnter={handleDrag}
//                                 onDragOver={handleDrag}
//                                 onDragLeave={handleDrag}
//                                 onDrop={handleDrop}
//                                 className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
//                                     dragActive
//                                         ? "border-indigo-500 bg-indigo-50"
//                                         : "border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50/50"
//                                 }`}
//                             >
//                                 <UploadCloud
//                                     size={40}
//                                     className={`mx-auto mb-3 ${dragActive ? "text-indigo-600" : "text-gray-400"}`}
//                                 />
//                                 <p className="text-sm text-gray-700">
//                                     <span className="font-semibold text-indigo-600">Click to upload</span>{" "}
//                                     or drag and drop
//                                 </p>
//                                 <p className="text-xs text-gray-500 mt-1">PNG, JPG or WEBP</p>
//                             </div>
//                         )}

//                         {errors.image && <p className={errorClass}>{errors.image[0]}</p>}
//                     </div>

//                     <div className="flex justify-end gap-3 pt-2">
//                         <button
//                             type="button"
//                             onClick={handleClose}
//                             className="px-4 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100"
//                         >
//                             Cancel
//                         </button>
//                         <button
//                             type="submit"
//                             disabled={submitting}
//                             className="px-5 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
//                         >
//                             {submitting ? "Saving..." : "Create"}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default AddManuscriptsForm;



// import axios from 'axios';
// import { ImagePlus, Trash2, UploadCloud, X } from 'lucide-react';
// import React, { useEffect, useRef, useState } from 'react';
// import ReactQuill from 'react-quill';
// import 'react-quill/dist/quill.snow.css';
// import Select from 'react-select';

// const emptyForm = {
//     title: "",
//     description: "",
//     beginning: "",
//     ending: "",
//     note: "",
//     status: "draft",
//     image: null,
// };

// const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

// const STATUS_OPTIONS = [
//     { value: "draft", label: "Draft" },
//     { value: "published", label: "Published" },
// ];

// const quillModules = {
//     toolbar: [
//         [{ header: [1, 2, 3, false] }],
//         ["bold", "italic", "underline", "strike"],
//         [{ list: "ordered" }, { list: "bullet" }],
//         ["link", "blockquote"],
//         ["clean"],
//     ],
// };

// const quillFormats = [
//     "header",
//     "bold",
//     "italic",
//     "underline",
//     "strike",
//     "list",
//     "bullet",
//     "link",
//     "blockquote",
// ];

// // Fixed editor height (change this value to resize all editors)
// const QUILL_HEIGHT = "160px";

// const quillStyles = `
//     .manuscript-quill .ql-toolbar.ql-snow {
//         border-top-left-radius: 0.5rem;
//         border-top-right-radius: 0.5rem;
//     }
//     .manuscript-quill .ql-container.ql-snow {
//         height: ${QUILL_HEIGHT};
//         border-bottom-left-radius: 0.5rem;
//         border-bottom-right-radius: 0.5rem;
//     }
//     .manuscript-quill .ql-editor {
//         height: 100%;
//         overflow-y: auto;
//     }
// `;

// const selectStyles = {
//     control: (base, state) => ({
//         ...base,
//         borderColor: state.isFocused ? "#6366f1" : "#d1d5db",
//         boxShadow: state.isFocused
//             ? "0 0 0 2px rgba(99,102,241,0.2)"
//             : "none",
//         borderRadius: "0.5rem",
//         fontSize: "0.875rem",
//         minHeight: "38px",
//         "&:hover": { borderColor: "#6366f1" },
//     }),
//     option: (base, state) => ({
//         ...base,
//         fontSize: "0.875rem",
//         backgroundColor: state.isSelected
//             ? "#6366f1"
//             : state.isFocused
//             ? "#eef2ff"
//             : "white",
//         color: state.isSelected ? "white" : "#1f2937",
//         cursor: "pointer",
//     }),
//     placeholder: (base) => ({
//         ...base,
//         color: "#9ca3af",
//         fontSize: "0.875rem",
//     }),
//     singleValue: (base) => ({
//         ...base,
//         color: "#1f2937",
//         fontSize: "0.875rem",
//     }),
//     menu: (base) => ({
//         ...base,
//         borderRadius: "0.5rem",
//         zIndex: 9999,
//         boxShadow:
//             "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)",
//     }),
//     menuList: (base) => ({
//         ...base,
//         maxHeight: "180px",
//         overflowY: "auto",
//     }),
// };

// const isQuillEmpty = (html) => !html || html === "<p><br></p>";

// const AddManuscriptsForm = ({
//     showForm,
//     setShowForm,
//     setReloadTrigger,
//     editingManuscript,
//     setEditingManuscript,
//     handleUpdate,
// }) => {
//     const [submitting, setSubmitting] = useState(false);
//     const [errors, setErrors] = useState({});
//     const [manuscriptForm, setManuscriptForm] = useState(emptyForm);
//     const [previewUrl, setPreviewUrl] = useState(null);
//     const [dragActive, setDragActive] = useState(false);
//     const fileInputRef = useRef(null);
//     const imgurl = import.meta.env.VITE_IMAGE_PATH;

//     useEffect(() => {
//         if (editingManuscript) {
//             setManuscriptForm({
//                 title: editingManuscript.title || "",
//                 description: editingManuscript.description || "",
//                 beginning: editingManuscript.beginning || "",
//                 ending: editingManuscript.ending || "",
//                 note: editingManuscript.note || "",
//                 status: editingManuscript.status || "draft",
//                 image: null,
//             });
//             setShowForm(true);
//         } else {
//             setManuscriptForm(emptyForm);
//         }
//         setErrors({});
//     }, [editingManuscript]);

//     // Create / revoke object URL for the selected image preview
//     useEffect(() => {
//         if (!manuscriptForm.image) {
//             setPreviewUrl(null);
//             return;
//         }
//         const url = URL.createObjectURL(manuscriptForm.image);
//         setPreviewUrl(url);
//         return () => URL.revokeObjectURL(url);
//     }, [manuscriptForm.image]);

//     const handleCreate = async (formData) => {
//         try {
//             await axios.post(route("ourmanuscripts.store"), formData, {
//                 headers: { "Content-Type": "multipart/form-data" },
//             });
//             setReloadTrigger((prev) => !prev);
//         } catch (error) {
//             console.log("Error creating manuscript", error);
//             throw error;
//         }
//     };

//     const handleClose = () => {
//         setShowForm(false);
//         setEditingManuscript(null);
//         setManuscriptForm(emptyForm);
//         setErrors({});
//         setDragActive(false);
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setErrors({});

//         const formData = new FormData();
//         for (const key in manuscriptForm) {
//             const value = manuscriptForm[key];
//             if (value === null || value === "") continue;
//             if (typeof value === "string" && isQuillEmpty(value)) continue;
//             formData.append(key, value);
//         }

//         // New manuscripts are always created as draft
//         if (!editingManuscript) {
//             formData.set("status", "draft");
//         }

//         try {
//             setSubmitting(true);

//             if (editingManuscript) {
//                 await handleUpdate(formData, editingManuscript.id);
//             } else {
//                 await handleCreate(formData);
//             }

//             handleClose();
//         } catch (error) {
//             if (error.response?.status === 422) {
//                 setErrors(error.response.data.errors || {});
//             }
//             console.log("Error saving data", error);
//         } finally {
//             setSubmitting(false);
//         }
//     };

//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setManuscriptForm((prev) => ({ ...prev, [name]: value }));
//     };

//     const handleQuillChange = (name) => (value) => {
//         setManuscriptForm((prev) => ({
//             ...prev,
//             [name]: isQuillEmpty(value) ? "" : value,
//         }));
//     };

//     const handleSelectChange = (name) => (selected) => {
//         setManuscriptForm((prev) => ({
//             ...prev,
//             [name]: selected ? selected.value : "",
//         }));
//     };

//     const getSelectValue = (options, value) =>
//         options.find((opt) => opt.value === value) || null;

//     const setImageFile = (file) => {
//         if (!file) return;
//         if (!ACCEPTED_TYPES.includes(file.type)) {
//             setErrors((prev) => ({
//                 ...prev,
//                 image: ["Only PNG, JPG or WEBP images are allowed."],
//             }));
//             return;
//         }
//         setErrors((prev) => {
//             const { image, ...rest } = prev;
//             return rest;
//         });
//         setManuscriptForm((prev) => ({ ...prev, image: file }));
//     };

//     const handleFileInput = (e) => {
//         setImageFile(e.target.files?.[0]);
//         e.target.value = "";
//     };

//     const handleDrag = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         if (e.type === "dragenter" || e.type === "dragover") {
//             setDragActive(true);
//         } else if (e.type === "dragleave") {
//             setDragActive(false);
//         }
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setDragActive(false);
//         setImageFile(e.dataTransfer.files?.[0]);
//     };

//     const removeSelectedImage = () => {
//         setManuscriptForm((prev) => ({ ...prev, image: null }));
//     };

//     if (!showForm) return null;

//     const inputClass =
//         "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500";
//     const labelClass = "block text-sm font-medium text-gray-700 mb-1";
//     const errorClass = "text-red-500 text-xs mt-1";

//     const existingImage = editingManuscript?.image
//         ? `${imgurl}/${editingManuscript.image}`
//         : null;
//     const currentImage = previewUrl || existingImage;

//     const renderQuill = (name, label) => (
//         <div>
//             <label className={labelClass}>{label}</label>
//             <ReactQuill
//                 theme="snow"
//                 value={manuscriptForm[name]}
//                 onChange={handleQuillChange(name)}
//                 modules={quillModules}
//                 formats={quillFormats}
//                 className="manuscript-quill bg-white"
//             />
//             {errors[name] && <p className={errorClass}>{errors[name][0]}</p>}
//         </div>
//     );

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//             <style>{quillStyles}</style>
//             <div className="bg-white rounded-xl max-w-3xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
//                 <div className="flex justify-between items-center mb-6">
//                     <h2 className="text-2xl font-bold text-gray-800">
//                         {editingManuscript ? "Edit Manuscript" : "Add New Manuscript"}
//                     </h2>
//                     <button
//                         type="button"
//                         onClick={handleClose}
//                         className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//                     >
//                         <X size={24} />
//                     </button>
//                 </div>

//                 <form onSubmit={handleSubmit} className="space-y-4">
//                     <div>
//                         <label className={labelClass}>Title *</label>
//                         <input
//                             type="text"
//                             name="title"
//                             value={manuscriptForm.title}
//                             onChange={handleChange}
//                             className={inputClass}
//                             required
//                         />
//                         {errors.title && <p className={errorClass}>{errors.title[0]}</p>}
//                     </div>

//                     {renderQuill("description", "Description")}
//                     {renderQuill("beginning", "Beginning")}
//                     {renderQuill("ending", "Ending")}
//                     {renderQuill("note", "Note")}

//                     {/* Status — only shown while editing */}
//                     {editingManuscript && (
//                         <div>
//                             <label className={labelClass}>Status</label>
//                             <Select
//                                 options={STATUS_OPTIONS}
//                                 value={getSelectValue(
//                                     STATUS_OPTIONS,
//                                     manuscriptForm.status
//                                 )}
//                                 onChange={handleSelectChange("status")}
//                                 placeholder="Select Status"
//                                 styles={selectStyles}
//                                 menuPlacement="auto"
//                             />
//                             {errors.status && <p className={errorClass}>{errors.status[0]}</p>}
//                         </div>
//                     )}

//                     <div>
//                         <label className={labelClass}>Image</label>

//                         <input
//                             ref={fileInputRef}
//                             type="file"
//                             name="image"
//                             accept="image/png,image/jpeg,image/webp"
//                             onChange={handleFileInput}
//                             className="hidden"
//                         />

//                         {currentImage ? (
//                             <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
//                                 <img
//                                     src={currentImage}
//                                     alt={editingManuscript?.title || "Manuscript preview"}
//                                     className="w-full h-56 object-cover"
//                                 />
//                                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
//                                     <button
//                                         type="button"
//                                         onClick={() => fileInputRef.current?.click()}
//                                         className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-gray-800 text-sm font-medium hover:bg-gray-100"
//                                     >
//                                         <ImagePlus size={16} />
//                                         Replace
//                                     </button>
//                                     {manuscriptForm.image && (
//                                         <button
//                                             type="button"
//                                             onClick={removeSelectedImage}
//                                             className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 text-white text-sm font-medium hover:bg-red-700"
//                                         >
//                                             <Trash2 size={16} />
//                                             Remove
//                                         </button>
//                                     )}
//                                 </div>
//                                 <div className="px-3 py-2 text-xs text-gray-600 bg-white border-t border-gray-200 truncate">
//                                     {manuscriptForm.image
//                                         ? `${manuscriptForm.image.name} (${(manuscriptForm.image.size / 1024).toFixed(1)} KB)`
//                                         : "Current image"}
//                                 </div>
//                             </div>
//                         ) : (
//                             <div
//                                 onClick={() => fileInputRef.current?.click()}
//                                 onDragEnter={handleDrag}
//                                 onDragOver={handleDrag}
//                                 onDragLeave={handleDrag}
//                                 onDrop={handleDrop}
//                                 className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
//                                     dragActive
//                                         ? "border-indigo-500 bg-indigo-50"
//                                         : "border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50/50"
//                                 }`}
//                             >
//                                 <UploadCloud
//                                     size={40}
//                                     className={`mx-auto mb-3 ${dragActive ? "text-indigo-600" : "text-gray-400"}`}
//                                 />
//                                 <p className="text-sm text-gray-700">
//                                     <span className="font-semibold text-indigo-600">Click to upload</span>{" "}
//                                     or drag and drop
//                                 </p>
//                                 <p className="text-xs text-gray-500 mt-1">PNG, JPG or WEBP</p>
//                             </div>
//                         )}

//                         {errors.image && <p className={errorClass}>{errors.image[0]}</p>}
//                     </div>

//                     <div className="flex justify-end gap-3 pt-2">
//                         <button
//                             type="button"
//                             onClick={handleClose}
//                             className="px-4 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100"
//                         >
//                             Cancel
//                         </button>
//                         <button
//                             type="submit"
//                             disabled={submitting}
//                             className="px-5 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
//                         >
//                             {submitting ? "Saving..." : editingManuscript ? "Update" : "Create"}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default AddManuscriptsForm;
