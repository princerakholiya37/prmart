import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaEdit,
  FaExclamationTriangle,
  FaImage,
  FaPlus,
  FaSave,
  FaTrashAlt,
} from "react-icons/fa";
import AdminLayout from "./AdminLayout";
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from "../services/products";

const initialForm = {
  id: null,
  name: "",
  category: "",
  price: "",
  rating: "",
  stock: "In Stock",
  tag: "",
  image: "",
  description: "",
  highlights: "",
};

export default function AdminProducts() {
  const visibleProductCount = 6;
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [productWindowStart, setProductWindowStart] = useState(0);
  const [formData, setFormData] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadAdminProducts = async () => {
      const storedUser = sessionStorage.getItem("prideUser");

      if (!storedUser) {
        navigate("/");
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser);

        if (parsedUser?.role !== "admin") {
          navigate("/");
          return;
        }

        setAdminUser(parsedUser);
        const productList = await fetchProducts();
        setProducts(productList);
      } catch (error) {
        console.error("Failed to restore admin session", error);
        sessionStorage.removeItem("prideUser");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    loadAdminProducts();
  }, [navigate]);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch) ||
        product.tag.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  useEffect(() => {
    setProductWindowStart(0);
  }, [search, selectedCategory]);

  useEffect(() => {
    const maxStartIndex = Math.max(filteredProducts.length - visibleProductCount, 0);

    if (productWindowStart > maxStartIndex) {
      setProductWindowStart(maxStartIndex);
    }
  }, [filteredProducts.length, productWindowStart, visibleProductCount]);

  const visibleProducts = useMemo(
    () =>
      filteredProducts.slice(
        productWindowStart,
        productWindowStart + visibleProductCount,
      ),
    [filteredProducts, productWindowStart, visibleProductCount],
  );

  const canSlideProducts = filteredProducts.length > visibleProductCount;
  const maxStartIndex = Math.max(filteredProducts.length - visibleProductCount, 0);

  const handleLogout = () => {
    sessionStorage.removeItem("prideUser");
    navigate("/");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleImageSelect = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((current) => ({
        ...current,
        image: String(reader.result || ""),
      }));
      setMessage(`${selectedFile.name} selected successfully.`);
    };

    reader.onerror = () => {
      setMessage("Unable to read the selected image.");
    };

    reader.readAsDataURL(selectedFile);
  };

  const resetForm = () => {
    setFormData(initialForm);
  };

  const handleEdit = (product) => {
    setFormData({
      ...product,
      price: String(product.price),
      rating: String(product.rating),
      highlights: product.highlights.join(", "),
    });
    setMessage(`Editing ${product.name}`);
  };

  const handleDelete = async (productId, productName) => {
    try {
      await deleteProduct(productId);
      setProducts((current) =>
        current.filter((product) => product.id !== productId),
      );
      setMessage(`${productName} deleted successfully.`);

      if (formData.id === productId) {
        resetForm();
      }
    } catch (error) {
      console.error("Failed to delete product", error);
      setMessage("Unable to delete product right now.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.name ||
      !formData.category ||
      !formData.price ||
      !formData.rating ||
      !formData.tag ||
      !formData.image ||
      !formData.description ||
      !formData.highlights
    ) {
      setMessage("Please fill all product fields before saving.");
      return;
    }

    const productPayload = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      price: Number(formData.price),
      rating: Number(formData.rating),
      stock: formData.stock,
      tag: formData.tag.trim(),
      image: formData.image.trim(),
      description: formData.description.trim(),
      highlights: formData.highlights
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      setSubmitting(true);

      if (formData.id) {
        const updatedProduct = await updateProduct(formData.id, productPayload);
        setProducts((current) =>
          current.map((product) =>
            product.id === updatedProduct.id ? updatedProduct : product,
          ),
        );
        setMessage(`${productPayload.name} updated successfully.`);
      } else {
        const createdProduct = await createProduct(productPayload);
        setProducts((current) => [createdProduct, ...current]);
        setMessage(`${productPayload.name} added successfully.`);
      }

      resetForm();
    } catch (error) {
      console.error("Failed to save product", error);
      setMessage("Unable to save product right now.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!adminUser || loading) {
    return null;
  }

  return (
    <AdminLayout
      adminName={adminUser.name || "Admin"}
      adminEmail={adminUser.email || "admin@gmail.com"}
      onLogout={handleLogout}
    >
      <div className="space-y-6">
        <header className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
            Product Management
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
            Add, update, delete and filter products
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500 sm:text-base">
            This is a separate admin section for catalog control. Manage product
            entries here without changing the main dashboard overview layout.
          </p>
        </header>

        <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                  Product Form
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                  {formData.id ? "Edit product" : "Add a new product"}
                </h3>
              </div>
              <button type="button" onClick={resetForm} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
                Reset Form
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input name="name" value={formData.name} onChange={handleChange} placeholder="Product name" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <input name="category" value={formData.category} onChange={handleChange} placeholder="Category" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <input name="price" type="number" min="0" value={formData.price} onChange={handleChange} placeholder="Price" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <input name="rating" type="number" min="0" max="5" step="0.1" value={formData.rating} onChange={handleChange} placeholder="Rating" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <input name="tag" value={formData.tag} onChange={handleChange} placeholder="Tag" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <select name="stock" value={formData.stock} onChange={handleChange} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]">
                  <option value="In Stock">In Stock</option>
                  <option value="Low Stock">Low Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Product image
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Select image from your device instead of typing a path.
                    </p>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-[1.1rem] bg-[#fff1f6] px-4 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-[#ffe4ee]">
                    <FaImage />
                    Choose Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                  </label>
                </div>

                {formData.image ? (
                  <div className="mt-4 overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white">
                    <img
                      src={formData.image}
                      alt="Selected product preview"
                      className="h-48 w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="mt-4 rounded-[1.4rem] border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-400">
                    No image selected yet
                  </div>
                )}
              </div>
              <textarea name="description" value={formData.description} onChange={handleChange} rows="4" placeholder="Description" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
              <textarea name="highlights" value={formData.highlights} onChange={handleChange} rows="3" placeholder="Highlights separated by commas" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />

              <button disabled={submitting} type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-[1.4rem] bg-[#9d245a] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#861d4c] disabled:cursor-not-allowed disabled:opacity-60">
                {formData.id ? <FaSave /> : <FaPlus />}
                {submitting
                  ? formData.id
                    ? "Updating..."
                    : "Adding..."
                  : formData.id
                    ? "Update Product"
                    : "Add Product"}
              </button>
            </form>

            {message && <p className="mt-4 text-sm font-medium text-green-600">{message}</p>}
          </article>

          <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                  Product Manager
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                  Category-wise product list
                </h3>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]">
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {visibleProducts.map((product) => (
                <div key={product.id} className="flex flex-col gap-4 rounded-[1.6rem] border border-slate-100 bg-slate-50 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 overflow-hidden rounded-2xl bg-white">
                        <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">{product.category}</p>
                        <h4 className="mt-1 text-lg font-semibold text-slate-900">{product.name}</h4>
                        <p className="mt-1 text-sm text-slate-500">Rs {product.price} | {product.stock}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button type="button" onClick={() => handleEdit(product)} className="inline-flex items-center gap-2 rounded-[1.1rem] bg-[#eef8ff] px-4 py-3 text-sm font-semibold text-[#116a9f] transition hover:bg-[#ddeffd]">
                        <FaEdit />
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(product.id, product.name)} className="inline-flex items-center gap-2 rounded-[1.1rem] bg-[#fff1f6] px-4 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-[#ffe4ee]">
                        <FaTrashAlt />
                        Delete
                      </button>
                    </div>
                  </div>

                  <p className="text-sm leading-6 text-slate-600">{product.description}</p>
                </div>
              ))}

              {canSlideProducts && (
                <div className="rounded-[1.6rem] border border-slate-100 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm font-medium text-slate-600">
                      Showing {productWindowStart + 1}-
                      {Math.min(
                        productWindowStart + visibleProductCount,
                        filteredProducts.length,
                      )}{" "}
                      of {filteredProducts.length} products
                    </p>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setProductWindowStart((current) =>
                            Math.max(current - 1, 0),
                          )
                        }
                        disabled={productWindowStart === 0}
                        className="rounded-[1rem] border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setProductWindowStart((current) =>
                            Math.min(current + 1, maxStartIndex),
                          )
                        }
                        disabled={productWindowStart >= maxStartIndex}
                        className="rounded-[1rem] bg-[#9d245a] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#861d4c] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max={maxStartIndex}
                    step="1"
                    value={productWindowStart}
                    onChange={(event) =>
                      setProductWindowStart(Number(event.target.value))
                    }
                    className="mt-4 w-full accent-[#9d245a]"
                  />
                </div>
              )}

              {filteredProducts.length === 0 && (
                <div className="rounded-[1.6rem] border border-dashed border-[#e6bfd0] bg-white p-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fff7e9] text-[#b97812]">
                    <FaExclamationTriangle />
                  </div>
                  <h4 className="mt-4 text-xl font-semibold text-slate-900">
                    No products match this filter
                  </h4>
                  <p className="mt-2 text-sm text-slate-500">
                    Change search text or category filter to see products.
                  </p>
                </div>
              )}
            </div>
          </article>
        </section>
      </div>
    </AdminLayout>
  );
}
