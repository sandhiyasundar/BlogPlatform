
const API = "http://localhost:5000/api";

// Registration
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const data = {
            username: document.getElementById("username").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        try {
            const response = await fetch(`${API}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            document.getElementById("message").textContent = result.message;

            if (response.ok) {
                registerForm.reset();
            }
        } catch (error) {
            document.getElementById("message").textContent = "Server connection failed";
        }
    });
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const data = {
            email: document.getElementById("loginEmail").value,
            password: document.getElementById("loginPassword").value
        };

        try {
            const response = await fetch(`${API}/auth`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            document.getElementById("message").textContent = result.message;

            if (response.ok) {
                localStorage.setItem("user", JSON.stringify(result.user));
                localStorage.setItem("token", result.token);
                window.location.href = "blog.html";
            }
        } catch (error) {
            document.getElementById("message").textContent = "Server connection failed";
        }
    });
}

// Create blog
const blogForm = document.getElementById("blogForm");

if (blogForm) {
    blogForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const user = JSON.parse(localStorage.getItem("user") || "null");

        if (!user) {
            alert("Please login first");
            window.location.href = "login.html";
            return;
        }

        const data = {
            user_id: user.id,
            title: document.getElementById("blogTitle").value,
            content: document.getElementById("blogContent").value
        };

        const response = await fetch(`${API}/blogs`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        document.getElementById("message").textContent = result.message;

        if (response.ok) {
            blogForm.reset();
            loadBlogs();
        }
    });

    loadBlogs();
}

// Load all blogs
async function loadBlogs() {
    const blogList = document.getElementById("blogList");
    if (!blogList) return;

    try {
        const response = await fetch(`${API}/blogs`);
        const blogs = await response.json();

        blogList.innerHTML = "";

        blogs.forEach(blog => {
            const article = document.createElement("article");
            article.className = "blog-card";

            const title = document.createElement("h3");
            title.textContent = blog.title;

            const author = document.createElement("p");
            author.textContent = "By " + blog.username;

            const content = document.createElement("p");
            content.textContent = blog.content;

            article.append(title, author, content);

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editBlog(blog);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteBlog(blog.id);

            article.append(editButton, deleteButton);

            const commentArea = document.createElement("div");
            const commentInput = document.createElement("input");
            commentInput.placeholder = "Write a comment";

            const commentButton = document.createElement("button");
            commentButton.textContent = "Comment";
            commentButton.onclick = () => addComment(blog.id, commentInput.value);

            const comments = document.createElement("div");
            comments.id = `comments-${blog.id}`;

            commentArea.append(commentInput, commentButton, comments);
            article.append(commentArea);
            blogList.appendChild(article);

            loadComments(blog.id);
        });
    } catch (error) {
        blogList.textContent = "Unable to load blogs.";
    }
}

// Edit blog
async function editBlog(blog) {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user || user.id !== blog.user_id) {
        alert("You can edit only your own blogs.");
        return;
    }

    const title = prompt("Enter new title:", blog.title);
    if (title === null) return;

    const content = prompt("Enter new content:", blog.content);
    if (content === null) return;

    const response = await fetch(`${API}/blogs/${blog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content })
    });

    const result = await response.json();
    alert(result.message);
    loadBlogs();
}

// Delete blog
async function deleteBlog(id) {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user) return alert("Please login first");

    if (!confirm("Are you sure you want to delete this blog?")) return;

    const response = await fetch(`${API}/blogs/${id}`, {
        method: "DELETE"
    });

    const result = await response.json();
    alert(result.message);
    loadBlogs();
}

// Load comments
async function loadComments(blogId) {
    const response = await fetch(`${API}/blogs/${blogId}/comments`);
    const comments = await response.json();

    const container = document.getElementById(`comments-${blogId}`);
    if (!container) return;

    container.innerHTML = "";

    comments.forEach(item => {
        const p = document.createElement("p");
        p.textContent = `${item.username}: ${item.comment}`;
        container.appendChild(p);
    });
}

// Add comment
async function addComment(blogId, comment) {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user) {
        alert("Please login first");
        return;
    }

    if (!comment.trim()) {
        alert("Enter a comment");
        return;
    }

    const response = await fetch(`${API}/blogs/${blogId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            user_id: user.id,
            comment: comment
        })
    });

    const result = await response.json();
    alert(result.message);
    loadComments(blogId);
}

// Logout
function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "login.html";
}
