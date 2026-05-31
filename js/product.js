const PAGE_SIZE = 5;

let currentPage = 0;
let totalPages = 1;

document.addEventListener("DOMContentLoaded", function () {
    const tbody = document.getElementById("product-table-body");
    const productCount = document.getElementById("product-count");
    const pagination = document.getElementById("product-pagination");

    loadProducts(currentPage, tbody, productCount, pagination);
});

async function loadProducts(page, tbody, productCount, pagination) {
    try {
        tbody.innerHTML = `
            <tr>
                <td colspan="10">Đang tải sản phẩm...</td>
            </tr>
        `;

        const result = await getProducts({
            page: page,
            size: PAGE_SIZE
        });

        const products = result.content || result.data?.content || result.data || result;
        const totalProducts = result.totalElements || result.data?.totalElements || products.length;
        totalPages = result.totalPages || result.data?.totalPages || Math.ceil(totalProducts / PAGE_SIZE) || 1;
        currentPage = page;

        if (!Array.isArray(products)) {
            throw new Error("Dữ liệu sản phẩm không phải danh sách");
        }

        if (productCount) {
            const start = products.length ? page * PAGE_SIZE + 1 : 0;
            const end = page * PAGE_SIZE + products.length;
            productCount.textContent = `Hiển thị ${start}-${end} trong số ${totalProducts} sản phẩm`;
        }

        tbody.innerHTML = products.map(function (product) {
            const variant = product.variants && product.variants.length > 0
                ? product.variants[0]
                : {};

            const primaryImage = product.images && product.images.find((item) => item.isPrimary);
            const firstImage = primaryImage || (product.images && product.images.length > 0
                ? product.images[0]
                : "");

            const image = typeof firstImage === "string"
                ? firstImage
                : firstImage.url || firstImage.imageUrl || firstImage.path || "";

            const imageSrc = normalizeImageUrl(image);
            const basePrice = formatMoney(product.basePrice);
            const salePrice = formatMoney(product.salePrice || product.basePrice);
            const sizes = product.variants && product.variants.length > 0
                ? [...new Set(product.variants.map((item) => item.size).filter(Boolean))]
                : [];
            const colors = product.variants && product.variants.length > 0
                ? [...new Map(product.variants
                    .filter((item) => item.color)
                    .map((item) => [item.color, item])).values()]
                : [];

            return `
                <tr>
                    <td>
                        <img class="product-image" src="${imageSrc}" alt="${product.name || "Sản phẩm"}">
                    </td>

                    <td>
                        <span class="category-tag">${product.categoryName || "Chưa phân loại"}</span>
                    </td>

                    <td>
                        <p class="product-name">${product.name || ""}</p>
                        <p class="product-meta">${joinText([product.brand, product.material, product.gender])}</p>
                    </td>

                    <td>
                        <p class="rating">${product.avgRating || 0} sao</p>
                        <p class="review-count">${product.reviewCount || 0} đánh giá</p>
                    </td>

                    <td>
                        <p class="base-price">${basePrice}</p>
                        <p class="product-price">${salePrice}</p>
                    </td>

                    <td>
                        <p class="product-description">${htmlToText(product.description || "")}</p>
                    </td>

                    <td>
                        <div class="variant-list">
                            ${renderSizes(sizes)}
                        </div>
                        <div class="color-list">
                            ${renderColors(colors, variant)}
                        </div>
                    </td>

                    <td class="product-sku">${variant.sku || ""}</td>

                    <td>${variant.stockQuantity || 0}</td>

                    <td>
                        <div class="action-button">
                            <select class="row-action-select">
                                <option value="edit">Sửa</option>
                                <option value="delete">Xóa</option>
                            </select>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        renderPagination(pagination, tbody, productCount);
    } catch (error) {
        console.error(error);

        if (productCount) {
            productCount.textContent = "Không thể tải sản phẩm";
        }

        tbody.innerHTML = `
            <tr>
                <td colspan="10">Không thể tải danh sách sản phẩm</td>
            </tr>
        `;
    }
}

function renderPagination(pagination, tbody, productCount) {
    if (!pagination) {
        return;
    }

    pagination.innerHTML = "";

    const prevButton = createPageButton("‹", currentPage - 1, currentPage === 0, false, tbody, productCount, pagination);
    pagination.appendChild(prevButton);

    for (let index = 0; index < totalPages; index++) {
        if (index > 2 && index < totalPages - 1) {
            if (index === 3) {
                const dots = document.createElement("span");
                dots.className = "dots";
                dots.textContent = "...";
                pagination.appendChild(dots);
            }
            continue;
        }

        const pageButton = createPageButton(
            String(index + 1),
            index,
            false,
            index === currentPage,
            tbody,
            productCount,
            pagination
        );
        pagination.appendChild(pageButton);
    }

    const nextButton = createPageButton("›", currentPage + 1, currentPage >= totalPages - 1, false, tbody, productCount, pagination);
    pagination.appendChild(nextButton);
}

function createPageButton(label, page, disabled, active, tbody, productCount, pagination) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = active ? "page-btn active" : "page-btn";
    button.textContent = label;
    button.disabled = disabled;

    button.addEventListener("click", function () {
        if (disabled || page === currentPage) {
            return;
        }

        loadProducts(page, tbody, productCount, pagination);
    });

    return button;
}

function formatMoney(value) {
    if (value === undefined || value === null || value === "") {
        return "0đ";
    }

    return Number(value).toLocaleString("vi-VN") + "đ";
}

function normalizeImageUrl(image) {
    if (!image) {
        return "https://via.placeholder.com/96?text=No+Image";
    }

    if (image.startsWith("http") || image.startsWith("data:")) {
        return image;
    }

    if (image.startsWith("/")) {
        return "http://localhost:8089" + image;
    }

    return "http://localhost:8089/" + image;
}

function joinText(items) {
    return items.filter(Boolean).join(" · ");
}

function renderSizes(sizes) {
    if (!sizes.length) {
        return "<span>-</span>";
    }

    return sizes.map((size) => `<span>${size}</span>`).join("");
}

function renderColors(colors, fallbackVariant) {
    if (!colors.length && fallbackVariant.color) {
        colors = [fallbackVariant];
    }

    if (!colors.length) {
        return "<span>-</span>";
    }

    return colors.map((item) => `
        <span class="color-item">
            <span class="color-dot" style="background: ${item.colorCode || "#ccc"}"></span>
            <span>${item.color}</span>
        </span>
    `).join("");
}

function htmlToText(html) {
    const div = document.createElement("div");
    div.innerHTML = html
        .replaceAll("&nbsp;", " ")
        .replaceAll("</p>", "</p> ");

    return div.textContent.trim();
}
