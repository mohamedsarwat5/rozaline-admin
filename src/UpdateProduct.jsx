import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Formik, Form, Field, FieldArray, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import {
  Package,
  FileText,
  Layers,
  DollarSign,
  CheckCircle,
  XCircle,
  Palette,
  Plus,
  Trash2,
  Loader2,
  ArrowLeft,
  Sparkles,
  Flame,
  Upload,
  Tag,
} from "lucide-react";

const baseUrl = import.meta.env.VITE_BASE_URL;

// مخطط التحقق (Validation Schema)
const ProductValidationSchema = Yup.object().shape({
  name: Yup.string().trim().required("Product name is required"),
  description: Yup.string().trim().required("Description is required"),
  // category: Yup.string().trim().required("Category is required"),
  category: Yup.array()
    .of(Yup.string().trim())
    .min(1, "Select at least one category")
    .required("Category is required"),
  price: Yup.number()
    .positive("Price must be positive")
    .required("Price is required"),
  onSale: Yup.boolean(),
  salePrice: Yup.number().when("onSale", {
    is: true,
    then: (schema) =>
      schema
        .positive("Sale price must be positive")
        .required("Sale price is required when sale is enabled"),
    otherwise: (schema) => schema.nullable().optional(),
  }),
  inStock: Yup.boolean(),
  newArrival: Yup.boolean(),
  bestSeller: Yup.boolean(),
  // colors: Yup.array()
  //   .of(
  //     Yup.object().shape({
  //       color: Yup.string().required("Color name is required"),
  //       image: Yup.string().trim().required("Image URL is required"),
  //       inStock: Yup.boolean(),
  //     }),
  //   )
  //   .min(1, "At least one color variant is required"),
  colors: Yup.array()
    .of(
      Yup.object().shape({
        color: Yup.string().required("Color name is required"),
        images: Yup.array()
          .of(Yup.string().trim().required("Image URL is required"))
          .min(1, "At least one image is required")
          .required("Images are required"),
        inStock: Yup.boolean(),
      }),
    )
    .min(1, "At least one color variant is required"),
  availableWeights: Yup.array().of(Yup.string()),
  availableLengths: Yup.array().of(Yup.string()),
});

// const ColorVariantRow = ({
//   colorItem,
//   index,
//   values,
//   setFieldValue,
//   remove,
//   isSubmitting,
// }) => {
//   const [previewUrl, setPreviewUrl] = useState(null);

//   useEffect(() => {
//     if (typeof colorItem.image === "string" && colorItem.image.trim() !== "") {
//       setPreviewUrl(colorItem.image);
//     } else {
//       setPreviewUrl(null);
//     }
//   }, [colorItem.image]);

//   return (
//     <div className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4 bg-slate-50/60 rounded-2xl border border-slate-200/60 hover:border-slate-300 transition-all">
//       <div className="flex-1 w-full flex flex-col gap-1">
//         <div className="relative">
//           <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
//             <Palette className="w-4 h-4 text-slate-400" />
//           </span>
//           <Field
//             name={`colors.${index}.color`}
//             type="text"
//             placeholder="Color name (e.g. Royal Blue)"
//             className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-sm"
//           />
//         </div>
//         <ErrorMessage
//           name={`colors.${index}.color`}
//           component="span"
//           className="text-xs font-medium text-red-500"
//         />
//       </div>

//       <div className="flex-2 w-full flex flex-col gap-1">
//         <div className="flex items-center gap-2">
//           <div className="relative flex-1">
//             <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
//               <Upload className="w-4 h-4 text-slate-400" />
//             </span>
//             <Field
//               name={`colors.${index}.image`}
//               type="text"
//               placeholder="Paste image URL here"
//               disabled={isSubmitting}
//               className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-sm"
//             />
//           </div>

//           {previewUrl && (
//             <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100 shadow-sm">
//               <img
//                 src={previewUrl}
//                 alt="Preview"
//                 className="w-full h-full object-cover"
//                 onError={() => setPreviewUrl(null)}
//               />
//             </div>
//           )}
//         </div>
//         <ErrorMessage
//           name={`colors.${index}.image`}
//           component="span"
//           className="text-xs font-medium text-red-500"
//         />
//       </div>

//       <div className="flex items-center gap-2 min-w-[110px] pt-2 md:pt-0">
//         <label className="inline-flex items-center cursor-pointer select-none">
//           <Field
//             type="checkbox"
//             name={`colors.${index}.inStock`}
//             className="sr-only peer"
//           />
//           <div className="relative w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:bg-indigo-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
//           <span className="ms-2 text-xs font-semibold text-slate-600">
//             {colorItem.inStock ? "In Stock" : "OOS"}
//           </span>
//         </label>
//       </div>

//       {values.colors.length > 1 && (
//         <button
//           type="button"
//           onClick={() => remove(index)}
//           className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors self-end md:self-center"
//         >
//           <Trash2 className="w-4 h-4" />
//         </button>
//       )}
//     </div>
//   );
// };

const ColorVariantRow = ({
  colorItem,
  index,
  values,
  remove,
  isSubmitting,
}) => {
  return (
    <div className="flex flex-col gap-4 p-4 bg-slate-50/60 rounded-2xl border border-slate-200/60 hover:border-slate-300 transition-all">
      {/* Color Name */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Palette className="w-4 h-4 text-slate-400" />
          </span>

          <Field
            name={`colors.${index}.color`}
            type="text"
            placeholder="Color name (e.g. Royal Blue)"
            disabled={isSubmitting}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-sm"
          />
        </div>

        {values.colors.length > 1 && (
          <button
            type="button"
            onClick={() => remove(index)}
            disabled={isSubmitting}
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <ErrorMessage
        name={`colors.${index}.color`}
        component="span"
        className="text-xs font-medium text-red-500"
      />

      {/* Images */}
      <div>
        <h4 className="text-sm font-semibold text-slate-700 mb-3">
          Color Images
        </h4>

        <FieldArray name={`colors.${index}.images`}>
          {({ push, remove: removeImage }) => (
            <div className="space-y-3">
              {colorItem.images?.map((image, imageIndex) => (
                <div key={imageIndex} className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <Upload className="w-4 h-4 text-slate-400" />
                    </span>

                    <Field
                      name={`colors.${index}.images.${imageIndex}`}
                      type="text"
                      placeholder="Paste image URL here"
                      disabled={isSubmitting}
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-sm"
                    />
                  </div>

                  {image && (
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0 bg-slate-100">
                      <img
                        src={image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {colorItem.images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeImage(imageIndex)}
                      disabled={isSubmitting}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}

              <ErrorMessage
                name={`colors.${index}.images`}
                component="span"
                className="text-xs font-medium text-red-500"
              />

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => push("")}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Another Image
              </button>
            </div>
          )}
        </FieldArray>
      </div>

      {/* Stock */}
      <div className="flex items-center gap-2">
        <label className="inline-flex items-center cursor-pointer select-none">
          <Field
            type="checkbox"
            name={`colors.${index}.inStock`}
            className="sr-only peer"
            disabled={isSubmitting}
          />

          <div className="relative w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:bg-indigo-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all"></div>

          <span className="ms-2 text-xs font-semibold text-slate-600">
            {colorItem.inStock ? "In Stock" : "OOS"}
          </span>
        </label>
      </div>
    </div>
  );
};

const UpdateProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [productData, setProductData] = useState(null);
  const [loadingProduct, setLoadingProduct] = useState(true);

  const weightOptions = [
    "one size",
    "50-80 kg",
    "80-120 kg",
    "Up to 80 kg (Bust: 105)",
    "Up to 110 kg (Bust: 120)",
    "one size (Bust: 125)",
    "Up to 110 kg",
    "Bust 108",
    "Bust 118",
  ];

  const lengthOptions = ["100", "105", "110", "143", "150"];

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`${baseUrl}/products/${id}`);
        // const enrichedColors = response.data.colors || [];
        const enrichedColors = (response.data.colors || []).map((color) => ({
          ...color,
          images: color.images?.length
            ? color.images
            : color.image
              ? [color.image]
              : [""],
        }));

        setProductData({
          ...response.data,
          colors: enrichedColors,
        });
      } catch (error) {
        console.error("Error fetching product:", error);
        alert("Failed to load product data.");
        navigate(-1);
      } finally {
        setLoadingProduct(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleUpdateSubmit = async (values, { setSubmitting }) => {
    try {
      const finalValues = {
        ...values,
        salePrice: values.onSale ? Number(values.salePrice) : null,
        // colors: values.colors.map((colorItem) => ({
        //   color: colorItem.color,
        //   inStock: colorItem.inStock,
        //   image: colorItem.image,
        // })),
        colors: values.colors.map((colorItem) => ({
          color: colorItem.color,
          inStock: colorItem.inStock,
          images: colorItem.images,
        })),
      };

      await axios.put(`${baseUrl}/products/${id}`, finalValues);
      alert("Product updated successfully!");
      navigate("/");
    } catch (error) {
      console.error("Error updating product:", error);
      alert(
        error.response?.data?.message ||
          "Something went wrong while updating the product.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProduct) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-500">
          Loading product details...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto my-10 p-6 md:p-8 bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.03)] border border-slate-100">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
              Update Product
            </h2>
            <p className="text-sm text-slate-400">
              Modify the existing product parameters and variations.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>
      </div>

      <Formik
        initialValues={{
          name: productData?.name || "",
          description: productData?.description || "",
          // category: productData?.category || "",
          category: Array.isArray(productData?.category)
            ? productData.category
            : productData?.category
              ? [productData.category]
              : [],
          price: productData?.price || "",
          onSale: productData?.onSale ?? false,
          salePrice: productData?.salePrice || "",
          inStock: productData?.inStock ?? true,
          newArrival: productData?.newArrival ?? false,
          bestSeller: productData?.bestSeller ?? false,
          availableWeights: productData?.availableWeights || [],
          availableLengths: productData?.availableLengths || [],
          // colors: productData?.colors || [
          //   { color: "", image: "", inStock: true },
          // ],
          colors: productData?.colors || [
            { color: "", images: [""], inStock: true },
          ],
        }}
        validationSchema={ProductValidationSchema}
        onSubmit={handleUpdateSubmit}
        enableReinitialize={true}
      >
        {({ values, isSubmitting, errors, touched, setFieldValue }) => (
          <Form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Package className="w-4 h-4 text-slate-400" /> Product Name
                </label>
                <Field
                  name="name"
                  type="text"
                  placeholder="e.g. Elegant Evening Dress"
                  className={`px-4 py-2.5 rounded-xl border bg-slate-50/50 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                    errors.name && touched.name
                      ? "border-red-400 focus:ring-red-200"
                      : "border-slate-200 focus:ring-indigo-100 focus:border-indigo-500"
                  }`}
                />
                <ErrorMessage
                  name="name"
                  component="span"
                  className="text-xs font-medium text-red-500 mt-1"
                />
              </div>

              {/* Category */}
              {/* <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-400" /> Category
                </label>
                <Field
                  name="category"
                  as="select"
                  className={`px-4 py-2.5 rounded-xl border bg-slate-50/50 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                    errors.category && touched.category
                      ? "border-red-400 focus:ring-red-200"
                      : "border-slate-200 focus:ring-indigo-100 focus:border-indigo-500"
                  }`}
                >
                  <option value="" disabled hidden>
                    Select a category
                  </option>
                  <option value="Sets">Sets</option>
                  <option value="Skirts">Skirts</option>
                  <option value="Blouses">Blouses</option>
                  <option value="Abaya">Abaya</option>
                  <option value="Soirée">Soirée</option>
                  <option value="Dresses">Dresses</option>
                  <option value="Cardigan">Cardigan</option>
                </Field>
                <ErrorMessage
                  name="category"
                  component="span"
                  className="text-xs font-medium text-red-500 mt-1"
                />
              </div> */}
              {/* Category */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-400" /> Categories
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    "Sets",
                    "Skirts",
                    "Blouses",
                    "Abaya",
                    "Soirée",
                    "Dresses",
                    "Cardigan",
                  ].map((category) => (
                    <label
                      key={category}
                      className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer"
                    >
                      <Field
                        type="checkbox"
                        name="category"
                        value={category}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      {category}
                    </label>
                  ))}
                </div>

                <ErrorMessage
                  name="category"
                  component="span"
                  className="text-xs font-medium text-red-500 mt-1"
                />
              </div>

              {/* Price */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-slate-400" /> Price (EGP)
                </label>
                <Field
                  name="price"
                  type="number"
                  placeholder="0.00"
                  className={`px-4 py-2.5 rounded-xl border bg-slate-50/50 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                    errors.price && touched.price
                      ? "border-red-400 focus:ring-red-200"
                      : "border-slate-200 focus:ring-indigo-100 focus:border-indigo-500"
                  }`}
                />
                <ErrorMessage
                  name="price"
                  component="span"
                  className="text-xs font-medium text-red-500 mt-1"
                />
              </div>

              {/* Sale Price */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-slate-400" /> Sale Price (EGP)
                </label>
                <Field
                  name="salePrice"
                  type="number"
                  placeholder="0.00"
                  disabled={!values.onSale}
                  className={`px-4 py-2.5 rounded-xl border bg-slate-50/50 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                    !values.onSale
                      ? "opacity-50 cursor-not-allowed bg-slate-100"
                      : ""
                  } ${
                    errors.salePrice && touched.salePrice
                      ? "border-red-400 focus:ring-red-200"
                      : "border-slate-200 focus:ring-indigo-100 focus:border-indigo-500"
                  }`}
                />
                <ErrorMessage
                  name="salePrice"
                  component="span"
                  className="text-xs font-medium text-red-500 mt-1"
                />
              </div>

              {/* Available Weights */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">
                  Available Weights
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {weightOptions.map((weight) => (
                    <label
                      key={weight}
                      className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer"
                    >
                      <Field
                        type="checkbox"
                        name="availableWeights"
                        value={weight}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      {weight}
                    </label>
                  ))}
                </div>
              </div>

              {/* Available Lengths */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">
                  Available Lengths (cm)
                </label>
                <div className="flex flex-col gap-4">
                  {lengthOptions.map((length) => (
                    <label
                      key={length}
                      className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer"
                    >
                      <Field
                        type="checkbox"
                        name="availableLengths"
                        value={length}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      {length} cm
                    </label>
                  ))}
                </div>
              </div>

              {/* Toggles & Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 md:col-span-2 p-5 bg-slate-50/50 rounded-2xl border border-slate-100/80">
                {/* On Sale Toggle */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    On Sale
                  </span>
                  <label className="inline-flex items-center cursor-pointer select-none mt-1">
                    <Field
                      type="checkbox"
                      name="onSale"
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:bg-indigo-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    <span className="ms-3 text-sm font-semibold text-slate-700">
                      {values.onSale ? (
                        <span className="text-indigo-600 flex items-center gap-1">
                          <Tag className="w-4 h-4" /> Sale Active
                        </span>
                      ) : (
                        <span className="text-slate-400">No Sale</span>
                      )}
                    </span>
                  </label>
                </div>

                {/* Stock Status */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Availability
                  </span>
                  <label className="inline-flex items-center cursor-pointer select-none mt-1">
                    <Field
                      type="checkbox"
                      name="inStock"
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:bg-indigo-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    <span className="ms-3 text-sm font-semibold text-slate-700">
                      {values.inStock ? (
                        <span className="text-emerald-600 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" /> In Stock
                        </span>
                      ) : (
                        <span className="text-amber-600 flex items-center gap-1">
                          <XCircle className="w-4 h-4" /> Out of stock
                        </span>
                      )}
                    </span>
                  </label>
                </div>

                {/* New Arrival */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    New Arrival
                  </span>
                  <label className="inline-flex items-center cursor-pointer select-none mt-1">
                    <Field
                      type="checkbox"
                      name="newArrival"
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:bg-indigo-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    <span className="ms-3 text-sm font-semibold text-slate-700">
                      {values.newArrival ? (
                        <span className="text-indigo-600 flex items-center gap-1">
                          <Sparkles className="w-4 h-4" /> Active
                        </span>
                      ) : (
                        <span className="text-slate-400">Inactive</span>
                      )}
                    </span>
                  </label>
                </div>

                {/* Best Seller */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Best Seller
                  </span>
                  <label className="inline-flex items-center cursor-pointer select-none mt-1">
                    <Field
                      type="checkbox"
                      name="bestSeller"
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:bg-indigo-600 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    <span className="ms-3 text-sm font-semibold text-slate-700">
                      {values.bestSeller ? (
                        <span className="text-amber-500 flex items-center gap-1">
                          <Flame className="w-4 h-4" /> Active
                        </span>
                      ) : (
                        <span className="text-slate-400">Inactive</span>
                      )}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-400" /> Description
              </label>
              <Field
                name="description"
                as="textarea"
                rows="4"
                placeholder="Write a comprehensive description here..."
                className={`px-4 py-2.5 rounded-xl border bg-slate-50/50 transition-all focus:outline-none focus:ring-2 focus:bg-white ${
                  errors.description && touched.description
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:ring-indigo-100 focus:border-indigo-500"
                }`}
              />
              <ErrorMessage
                name="description"
                component="span"
                className="text-xs font-medium text-red-500 mt-1"
              />
            </div>

            <hr className="my-6 border-slate-100" />

            {/* Color Variants */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-md font-bold text-slate-800">
                    Color Variants
                  </h3>
                  <p className="text-xs text-slate-400">
                    Modify variants, update image links or keep existing ones.
                  </p>
                </div>
                {typeof errors.colors === "string" && (
                  <span className="text-xs font-medium text-red-500">
                    {errors.colors}
                  </span>
                )}
              </div>

              <FieldArray name="colors">
                {({ push, remove }) => (
                  <div className="space-y-4">
                    {values.colors.map((colorItem, index) => (
                      <ColorVariantRow
                        key={index}
                        colorItem={colorItem}
                        index={index}
                        values={values}
                        remove={remove}
                        isSubmitting={isSubmitting}
                      />
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        push({
                          color: "",
                          images: [""],
                          inStock: true,
                        })
                      }
                      className="w-full py-3 border-2 border-dashed border-slate-200 hover:border-indigo-400 text-slate-500 hover:text-indigo-600 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold transition-all hover:bg-indigo-50/20"
                    >
                      <Plus className="w-4 h-4" /> Add Color Variant
                    </button>
                  </div>
                )}
              </FieldArray>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 focus:outline-none"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Updating
                    Product...
                  </>
                ) : (
                  "Update Product Details"
                )}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default UpdateProductForm;
